import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.favorable-outcomes.v1 — serves HF-MAT-C-22-04 ("Hændelser":
 * identify which outcomes belong to an event defined on a fair die, and
 * find its probability) and HF-MAT-C-22-09 ("Gunstige og mulige udfald":
 * the general P(A) = favorable/possible formula, widened to balls-in-a-
 * bag and cards-in-a-deck). 22-04 is forced to the "die" scenario only
 * (its own manuscript scope); 22-09 draws from all three scenarios, per
 * that lesson's own broadening.
 */

const DIE_CONDITIONS = ["lige", "ulige", "stoerre-end", "mindre-end"] as const;
type DieCondition = (typeof DIE_CONDITIONS)[number];

type DieScenario = { scenario: "die"; condition: DieCondition; threshold?: number };
type BallsScenario = { scenario: "balls"; totalCount: number; favorableCount: number; colorNameDa: string };
type CardsScenario = { scenario: "cards"; totalCount: number; favorableCount: number; descriptionDa: string };
export type FavorableOutcomesParams = DieScenario | BallsScenario | CardsScenario;

function matchesDieCondition(face: number, condition: DieCondition, threshold: number): boolean {
  if (condition === "lige") return face % 2 === 0;
  if (condition === "ulige") return face % 2 === 1;
  if (condition === "stoerre-end") return face > threshold;
  return face < threshold;
}

function buildDieCandidate(rng: Rng): DieScenario {
  const condition = pick(rng, DIE_CONDITIONS);
  if (condition === "stoerre-end" || condition === "mindre-end") {
    const threshold = condition === "stoerre-end" ? randInt(rng, 1, 5) : randInt(rng, 2, 6);
    return { scenario: "die", condition, threshold };
  }
  return { scenario: "die", condition };
}

const BALL_COLORS_DA = ["røde", "blå", "grønne", "gule"];

function buildBallsCandidate(rng: Rng): BallsScenario {
  const favorableCount = randInt(rng, 1, 6);
  const otherCount = randInt(rng, 1, 8);
  return { scenario: "balls", totalCount: favorableCount + otherCount, favorableCount, colorNameDa: pick(rng, BALL_COLORS_DA) };
}

const CARD_DESCRIPTIONS: { descriptionDa: string; favorableCount: number }[] = [
  { descriptionDa: "et es", favorableCount: 4 },
  { descriptionDa: "et billedkort (knægt, dame eller konge)", favorableCount: 12 },
  { descriptionDa: "et rødt kort", favorableCount: 26 },
  { descriptionDa: "et sort kort", favorableCount: 26 },
  { descriptionDa: "en hjerter", favorableCount: 13 },
];

function buildCardsCandidate(rng: Rng): CardsScenario {
  const choice = pick(rng, CARD_DESCRIPTIONS);
  return { scenario: "cards", totalCount: 52, favorableCount: choice.favorableCount, descriptionDa: choice.descriptionDa };
}

function buildCandidate(rng: Rng, scenarioPool: readonly ("die" | "balls" | "cards")[]): FavorableOutcomesParams {
  const scenario = pick(rng, scenarioPool);
  if (scenario === "balls") return buildBallsCandidate(rng);
  if (scenario === "cards") return buildCardsCandidate(rng);
  return buildDieCandidate(rng);
}

function validateParams(params: FavorableOutcomesParams): string[] {
  const issues: string[] = [];
  if (params.scenario === "die") {
    if ((params.condition === "stoerre-end" || params.condition === "mindre-end") && (params.threshold === undefined || params.threshold < 1 || params.threshold > 6)) {
      issues.push("threshold must be between 1 and 6 for a comparison condition");
    }
  } else {
    if (!Number.isInteger(params.totalCount) || !Number.isInteger(params.favorableCount) || params.favorableCount < 1 || params.favorableCount > params.totalCount) {
      issues.push("favorableCount must be a positive integer no greater than totalCount");
    }
  }
  return issues;
}

const SCENARIO_POOL_BY_LESSON: Record<string, readonly ("die" | "balls" | "cards")[]> = {
  "HF-MAT-C-22-04": ["die"],
  "HF-MAT-C-22-09": ["die", "balls", "cards"],
};

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Closed-form arithmetic (not the enumeration loop `buildAnswerKey`
 * itself uses for the die scenario) — genuinely different mechanism,
 * used only as this family's reference-check oracle. */
function closedFormFavorableCount(params: FavorableOutcomesParams): { favorable: number; possible: number } {
  if (params.scenario !== "die") return { favorable: params.favorableCount, possible: params.totalCount };
  if (params.condition === "lige") return { favorable: 3, possible: 6 };
  if (params.condition === "ulige") return { favorable: 3, possible: 6 };
  if (params.condition === "stoerre-end") return { favorable: 6 - (params.threshold ?? 0), possible: 6 };
  return { favorable: (params.threshold ?? 1) - 1, possible: 6 };
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityFavorableOutcomesFamily: ExerciseFamilyDefinition<FavorableOutcomesParams, DecimalField> = {
  familyId: "probability.favorable-outcomes.v1",
  generatorVersion: "probability-favorable-outcomes-v1",
  supportedLessonCodes: ["HF-MAT-C-22-04", "HF-MAT-C-22-09"],
  requiredConcepts: ["haendelse", "gunstige-udfald", "p-af-a-formel", "lige-sandsynlige-grundudfald"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): FavorableOutcomesParams {
    const scenarioPool = SCENARIO_POOL_BY_LESSON[context.catalogueCode] ?? ["die"];
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, scenarioPool);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.favorable-outcomes.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const { favorable, possible } = closedFormFavorableCount(params);
    return verifyByRecomputation(answerKey.expected, roundTo4(favorable / possible), 0.0001, "probability.favorable-outcomes.v1");
  },

  buildPromptDa(params) {
    if (params.scenario === "die") {
      if (params.condition === "lige") return "Vi kaster en fair terning. Find sandsynligheden for hændelsen A: terningen viser et lige tal.";
      if (params.condition === "ulige") return "Vi kaster en fair terning. Find sandsynligheden for hændelsen A: terningen viser et ulige tal.";
      if (params.condition === "stoerre-end") return `Vi kaster en fair terning. Find sandsynligheden for hændelsen A: terningen viser et tal større end ${params.threshold}.`;
      return `Vi kaster en fair terning. Find sandsynligheden for hændelsen A: terningen viser et tal mindre end ${params.threshold}.`;
    }
    if (params.scenario === "balls") {
      return `En pose indeholder ${params.totalCount} lige sandsynlige kugler, hvoraf ${params.favorableCount} er ${params.colorNameDa}. Vi trækker én kugle tilfældigt. Find sandsynligheden for, at kuglen er ${params.colorNameDa}.`;
    }
    return `Du trækker ét kort tilfældigt fra et almindeligt spil med ${params.totalCount} kort uden jokere, hvor alle kort er lige sandsynlige. Find sandsynligheden for at trække ${params.descriptionDa}.`;
  },

  buildAnswerKey(params): DecimalField {
    let favorable: number;
    let possible: number;
    if (params.scenario === "die") {
      const faces = [1, 2, 3, 4, 5, 6];
      const threshold = params.threshold ?? 0;
      favorable = faces.filter((face) => matchesDieCondition(face, params.condition, threshold)).length;
      possible = faces.length;
    } else {
      favorable = params.favorableCount;
      possible = params.totalCount;
    }
    return { kind: "decimal", expected: roundTo4(favorable / possible), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    const { favorable, possible } = closedFormFavorableCount(params);
    const probability = roundTo4(favorable / possible);
    const percent = Math.round(probability * 1000) / 10;
    if (params.scenario === "die") {
      return `Der er ${possible} lige sandsynlige udfald i alt, og ${favorable} af dem opfylder betingelsen. P(A) = ${favorable}/${possible} = ${formatNumberDa(probability)} (cirka ${formatNumberDa(percent)}%).`;
    }
    if (params.scenario === "balls") {
      return `Der er ${possible} lige sandsynlige kugler i alt, og ${favorable} af dem er ${params.colorNameDa}. P(A) = ${favorable}/${possible} = ${formatNumberDa(probability)} (cirka ${formatNumberDa(percent)}%).`;
    }
    return `Der er ${possible} lige sandsynlige kort i alt, og ${favorable} af dem opfylder betingelsen (${params.descriptionDa}). P(A) = ${favorable}/${possible} = ${formatNumberDa(probability)} (cirka ${formatNumberDa(percent)}%).`;
  },

  buildHintsDa() {
    return ["Tæl først, hvor mange gunstige udfald der er (dem, der opfylder betingelsen), og hvor mange mulige udfald der er i alt. Divider gunstige med mulige — men kun når grundudfaldene er lige sandsynlige."];
  },

  boundaryParams() {
    return [
      { scenario: "die", condition: "lige" }, // manuscript 22-04: P=3/6=0.5
      { scenario: "die", condition: "stoerre-end", threshold: 4 }, // manuscript 22-09: P=2/6≈0.333
      { scenario: "balls", totalCount: 8, favorableCount: 2, colorNameDa: "røde" }, // manuscript 22-09: P=2/8=0.25
      { scenario: "cards", totalCount: 52, favorableCount: 4, descriptionDa: "et es" }, // manuscript 22-09: P=4/52≈0.0769
    ];
  },
};
