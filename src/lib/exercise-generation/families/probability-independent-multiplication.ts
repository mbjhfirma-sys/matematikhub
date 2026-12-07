import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.independent-multiplication.v1 — serves HF-MAT-C-22-13
 * ("Sandsynligheden for både det ene og det andet udfald"): multiply the
 * probabilities of two independent events (two dice both showing a
 * specific value, or one meeting condition A while the other meets
 * condition B), directly modeled on the manuscript's own two-dice
 * examples.
 */

const CONDITION_VALUES = ["lig-med", "lige", "stoerre-end"] as const;
type Condition = (typeof CONDITION_VALUES)[number];

export type IndependentMultiplicationParams = {
  conditionA: Condition;
  valueA?: number;
  conditionB: Condition;
  valueB?: number;
};

function matchesCondition(face: number, condition: Condition, value: number | undefined): boolean {
  if (condition === "lig-med") return face === value;
  if (condition === "lige") return face % 2 === 0;
  return face > (value ?? 0);
}

function describeCondition(condition: Condition, value: number | undefined): string {
  if (condition === "lig-med") return `viser ${value}`;
  if (condition === "lige") return "viser et lige tal";
  return `viser et tal større end ${value}`;
}

function buildConditionWithValue(rng: Rng): { condition: Condition; value?: number } {
  const condition = pick(rng, CONDITION_VALUES);
  if (condition === "lig-med") return { condition, value: randInt(rng, 1, 6) };
  if (condition === "stoerre-end") return { condition, value: randInt(rng, 1, 5) };
  return { condition };
}

function buildCandidate(rng: Rng): IndependentMultiplicationParams {
  const a = buildConditionWithValue(rng);
  const b = buildConditionWithValue(rng);
  return { conditionA: a.condition, valueA: a.value, conditionB: b.condition, valueB: b.value };
}

function validateParams(): string[] {
  return [];
}

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Table-enumeration (build all 36 ordered (red,blue) pairs explicitly,
 * then count how many satisfy both conditions, matching the manuscript's
 * own 6x6-table explanation) — a genuinely different mechanism from
 * `buildAnswerKey`'s own direct multiplication of the two single-die
 * probabilities, used only as this family's reference-check oracle. */
function tableEnumerationProbability(params: IndependentMultiplicationParams): number {
  let favorable = 0;
  for (let red = 1; red <= 6; red++) {
    for (let blue = 1; blue <= 6; blue++) {
      if (matchesCondition(red, params.conditionA, params.valueA) && matchesCondition(blue, params.conditionB, params.valueB)) favorable++;
    }
  }
  return roundTo4(favorable / 36);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityIndependentMultiplicationFamily: ExerciseFamilyDefinition<IndependentMultiplicationParams, DecimalField> = {
  familyId: "probability.independent-multiplication.v1",
  generatorVersion: "probability-independent-multiplication-v1",
  supportedLessonCodes: ["HF-MAT-C-22-13"],
  requiredConcepts: ["uafhaengige-forsoeg", "multiplikationsregel-for-sandsynlighed"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): IndependentMultiplicationParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams().length === 0) return candidate;
    }
    throw new Error("probability.independent-multiplication.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, tableEnumerationProbability(params), 0.0001, "probability.independent-multiplication.v1");
  },

  buildPromptDa(params) {
    const descA = describeCondition(params.conditionA, params.valueA);
    const descB = describeCondition(params.conditionB, params.valueB);
    return `Vi kaster to fair terninger, en rød og en blå, uafhængigt af hinanden. Find sandsynligheden for, at den røde terning ${descA}, OG den blå terning ${descB}.`;
  },

  buildAnswerKey(params): DecimalField {
    const faces = [1, 2, 3, 4, 5, 6];
    const countA = faces.filter((f) => matchesCondition(f, params.conditionA, params.valueA)).length;
    const countB = faces.filter((f) => matchesCondition(f, params.conditionB, params.valueB)).length;
    const pA = countA / 6;
    const pB = countB / 6;
    return { kind: "decimal", expected: roundTo4(pA * pB), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    const faces = [1, 2, 3, 4, 5, 6];
    const countA = faces.filter((f) => matchesCondition(f, params.conditionA, params.valueA)).length;
    const countB = faces.filter((f) => matchesCondition(f, params.conditionB, params.valueB)).length;
    const pA = countA / 6;
    const pB = countB / 6;
    return `Den røde terning har sandsynligheden ${countA}/6 = ${formatNumberDa(roundTo4(pA))} for sin betingelse, og den blå har ${countB}/6 = ${formatNumberDa(roundTo4(pB))} for sin. Fordi de to kast er uafhængige, ganger vi: ${formatNumberDa(roundTo4(pA))} · ${formatNumberDa(roundTo4(pB))} = ${formatNumberDa(roundTo4(pA * pB))}.`;
  },

  buildHintsDa() {
    return ["Find hver terning's egen sandsynlighed for sin betingelse, og gang dem sammen — det kræver, at de to forsøg er uafhængige."];
  },

  boundaryParams() {
    return [
      { conditionA: "lig-med", valueA: 6, conditionB: "lig-med", valueB: 6 }, // manuscript 22-13: 1/6 · 1/6 = 1/36
      { conditionA: "lige", conditionB: "stoerre-end", valueB: 4 }, // manuscript 22-13: 1/2 · 1/3 = 1/6
    ];
  },
};
