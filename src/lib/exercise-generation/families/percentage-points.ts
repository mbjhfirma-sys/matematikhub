import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * percentage-points.vs-relative.v1 — HF-MAT-C-07-10 ("Procent og
 * procentpoint"). The two compared percentages are never independently
 * random: `toPercent` is always `fromPercent` scaled by one of a fixed set
 * of exact ratios (`RELATIVE_RATIOS`), chosen so the relative percentage
 * change itself (not just the procentpoint difference) is always an exact
 * whole number — e.g. 5/4 is "+25 %", never a repeating decimal. The
 * head-count figures shown in the explanation ARE rounded for narrative
 * illustration only; they are never the graded quantity.
 */

type RelativeRatio = { numerator: number; denominator: number; relativePercent: number };

const RELATIVE_RATIOS: readonly RelativeRatio[] = [
  { numerator: 5, denominator: 4, relativePercent: 25 },
  { numerator: 4, denominator: 5, relativePercent: -20 },
  { numerator: 3, denominator: 2, relativePercent: 50 },
  { numerator: 6, denominator: 5, relativePercent: 20 },
  { numerator: 11, denominator: 10, relativePercent: 10 },
  { numerator: 2, denominator: 1, relativePercent: 100 },
  { numerator: 1, denominator: 2, relativePercent: -50 },
  { numerator: 9, denominator: 10, relativePercent: -10 },
  { numerator: 21, denominator: 20, relativePercent: 5 },
  { numerator: 19, denominator: 20, relativePercent: -5 },
  { numerator: 7, denominator: 5, relativePercent: 40 },
  { numerator: 3, denominator: 5, relativePercent: -40 },
];

const ACTIVITIES = ["cykler til arbejde", "bruger bussen til skole", "bor i en lejlighed", "handler i den lokale butik"] as const;

type AnswerDirection = "points" | "relative";

export type PercentagePointsParams = {
  activity: string;
  total: number;
  fromPercent: number;
  ratio: RelativeRatio;
  direction: AnswerDirection;
};

function buildCandidate(rng: Rng): PercentagePointsParams {
  const ratio = pick(rng, RELATIVE_RATIOS);
  const maxK = Math.floor(95 / ratio.denominator);
  const k = randInt(rng, 1, Math.max(1, maxK));
  const fromPercent = ratio.denominator * k;
  const total = randInt(rng, 5, 50) * 10;
  const activity = pick(rng, ACTIVITIES);
  const direction: AnswerDirection = rng() < 0.5 ? "points" : "relative";
  return { activity, total, fromPercent, ratio, direction };
}

function toPercentOf(params: PercentagePointsParams): number {
  return (params.fromPercent * params.ratio.numerator) / params.ratio.denominator;
}

function validateParams(params: PercentagePointsParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.total) || params.total <= 0) issues.push("total must be a positive integer");
  if (!Number.isInteger(params.fromPercent) || params.fromPercent <= 0 || params.fromPercent >= 100) issues.push("fromPercent must be an integer in (0, 100)");
  const toPercent = toPercentOf(params);
  if (!Number.isInteger(toPercent) || toPercent <= 0) issues.push("the derived toPercent must be a positive integer");
  if (params.direction !== "points" && params.direction !== "relative") issues.push("invalid direction");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const percentagePointsFamily: ExerciseFamilyDefinition<PercentagePointsParams, DecimalField> = {
  familyId: "percentage-points.vs-relative.v1",
  generatorVersion: "percentage-points-vs-relative-v1",
  supportedLessonCodes: ["HF-MAT-C-07-10"],
  requiredConcepts: ["procentpoint-vs-relativ-aendring"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentagePointsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-points.vs-relative.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // First checks the RATIO TABLE's own internal consistency (an
  // independently-derived invariant, not a lookup) — the lesson's own
  // central risk is a mismatched numerator/denominator/relativePercent
  // triple. Only then checks the "points" direction's subtraction.
  referenceCheck(params, answerKey) {
    const recomputedRelativePercent = (params.ratio.numerator / params.ratio.denominator - 1) * 100;
    if (Math.abs(recomputedRelativePercent - params.ratio.relativePercent) > 1e-6) {
      return {
        ok: false,
        detail: `ratio ${params.ratio.numerator}/${params.ratio.denominator} implies a relative change of ${recomputedRelativePercent} %, but the table has ${params.ratio.relativePercent} %`,
      };
    }
    if (params.direction === "relative") return { ok: true };
    const toPercent = (params.fromPercent * params.ratio.numerator) / params.ratio.denominator;
    return verifyByRecomputation(answerKey.expected, toPercent - params.fromPercent, 1e-9, "percentage-points: toPercent - fromPercent");
  },

  buildPromptDa(params) {
    const toPercent = toPercentOf(params);
    const question = params.direction === "points" ? "Hvor mange procentpoint er andelen ændret?" : "Hvor mange procent er andelen relativt ændret (med fortegn)?";
    return `I en gruppe på ${params.total} personer var andelen, der ${params.activity}, først ${params.fromPercent} %. Nu er andelen ${toPercent} %. ${question}`;
  },

  buildAnswerKey(params): DecimalField {
    const toPercent = toPercentOf(params);
    if (params.direction === "points") {
      return { kind: "decimal", expected: toPercent - params.fromPercent, decimalPlaces: 0, absoluteTolerance: 0 };
    }
    return { kind: "decimal", expected: params.ratio.relativePercent, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const toPercent = toPercentOf(params);
    const pointsChange = toPercent - params.fromPercent;
    const countFrom = Math.round((params.total * params.fromPercent) / 100);
    const countTo = Math.round((params.total * toPercent) / 100);
    return `Procentpoint-ændringen er den direkte forskel mellem de to procenttal: ${toPercent} % − ${params.fromPercent} % = ${pointsChange} procentpoint. Den relative ændring sammenligner forskellen med den OPRINDELIGE procent: (${toPercent} − ${params.fromPercent})/${params.fromPercent} · 100 = ${params.ratio.relativePercent} %. Ud af ${params.total} personer er det cirka ${countFrom} personer, der blev til cirka ${countTo} personer.`;
  },

  buildHintsDa(params) {
    if (params.direction === "points") {
      return ["Procentpoint findes ved direkte at trække de to procenttal fra hinanden — ikke ved at sammenligne med helheden."];
    }
    return [`Den relative ændring sammenligner forskellen med den OPRINDELIGE procent (${params.fromPercent} %), ikke med antallet af personer.`];
  },

  // The lesson's own central confusion: answering with the OTHER
  // quantity (procentpoint vs. relativ ændring) than the one asked for.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const toPercent = toPercentOf(params);
    const pointsChange = toPercent - params.fromPercent;
    const relativeChange = params.ratio.relativePercent;
    if (pointsChange === relativeChange) return undefined; // the two quantities happen to coincide for this instance — nothing to distinguish
    if (params.direction === "points" && Math.abs(num - relativeChange) < 1e-9) {
      return `Det ligner, du har svaret med den RELATIVE ændring (${relativeChange} %) i stedet for procentpoint-forskellen. Procentpoint er den direkte forskel: ${toPercent} − ${params.fromPercent} = ${pointsChange}.`;
    }
    if (params.direction === "relative" && Math.abs(num - pointsChange) < 1e-9) {
      return `Det ligner, du har svaret med procentpoint-forskellen (${pointsChange}) i stedet for den relative ændring. Den relative ændring sammenligner forskellen med den OPRINDELIGE procent (${params.fromPercent} %), ikke med antal personer eller den direkte forskel.`;
    }
    return undefined;
  },
};
