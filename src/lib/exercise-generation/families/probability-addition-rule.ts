import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.addition-rule.v1 — serves HF-MAT-C-22-11 ("Sandsynligheden
 * for enten det ene eller det andet udfald"): the simple addition rule
 * P(u eller v) = p+q for two GENUINELY disjoint outcomes (the manuscript's
 * own lykkehjul example), and the die-events scenario where two named
 * events may or may not overlap — the manuscript's own warning that the
 * naive sum double-counts a shared outcome (the six that is both "lige"
 * and "større end fire"). Both scenarios compute the TRUE union
 * probability; `buildExplanationDa` names whether the instance happened to
 * overlap or not, since the correct method (count the union, don't assume)
 * is the same either way.
 */

const CONDITION_VALUES = ["lige", "ulige", "stoerre-end", "mindre-end", "lig-med"] as const;
type Condition = (typeof CONDITION_VALUES)[number];

type DisjointScenario = { scenario: "disjoint"; nameA: string; nameB: string; partsA: number; partsB: number };
type DieEventsScenario = { scenario: "die-events"; conditionA: Condition; valueA?: number; conditionB: Condition; valueB?: number };
export type AdditionRuleParams = DisjointScenario | DieEventsScenario;

function matchesCondition(face: number, condition: Condition, value: number | undefined): boolean {
  if (condition === "lige") return face % 2 === 0;
  if (condition === "ulige") return face % 2 === 1;
  if (condition === "stoerre-end") return face > (value ?? 0);
  if (condition === "mindre-end") return face < (value ?? 7);
  return face === value;
}

function buildConditionWithValue(rng: Rng): { condition: Condition; value?: number } {
  const condition = pick(rng, CONDITION_VALUES);
  if (condition === "stoerre-end") return { condition, value: randInt(rng, 1, 5) };
  if (condition === "mindre-end") return { condition, value: randInt(rng, 2, 6) };
  if (condition === "lig-med") return { condition, value: randInt(rng, 1, 6) };
  return { condition };
}

const DISJOINT_NAME_PAIRS: [string, string][] = [
  ["rød", "grøn"],
  ["blå", "gul"],
  ["rød", "blå"],
];

function buildCandidate(rng: Rng): AdditionRuleParams {
  if (randInt(rng, 0, 1) === 0) {
    const [nameA, nameB] = pick(rng, DISJOINT_NAME_PAIRS);
    const partsA = randInt(rng, 1, 5);
    const partsB = randInt(rng, 1, 10 - partsA - 1);
    return { scenario: "disjoint", nameA, nameB, partsA, partsB };
  }
  const a = buildConditionWithValue(rng);
  const b = buildConditionWithValue(rng);
  return { scenario: "die-events", conditionA: a.condition, valueA: a.value, conditionB: b.condition, valueB: b.value };
}

function validateParams(params: AdditionRuleParams): string[] {
  const issues: string[] = [];
  if (params.scenario === "disjoint") {
    if (params.partsA < 1 || params.partsB < 1 || params.partsA + params.partsB >= 10) issues.push("partsA and partsB must be positive and sum to less than 10 (out of a 10-part field)");
  }
  return issues;
}

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Inclusion-exclusion (count(A) + count(B) − count(A∩B)) — a genuinely
 * different algorithm from `buildAnswerKey`'s own direct union-enumeration
 * (checking each face against EITHER condition in one pass) — used only
 * as this family's reference-check oracle for the die-events scenario. For
 * the disjoint scenario, percent-unit addition is used instead of
 * `buildAnswerKey`'s own decimal-unit addition. */
function independentUnionProbability(params: AdditionRuleParams): number {
  if (params.scenario === "disjoint") {
    const percentA = params.partsA * 10;
    const percentB = params.partsB * 10;
    return roundTo4((percentA + percentB) / 100);
  }
  const faces = [1, 2, 3, 4, 5, 6];
  const countA = faces.filter((f) => matchesCondition(f, params.conditionA, params.valueA)).length;
  const countB = faces.filter((f) => matchesCondition(f, params.conditionB, params.valueB)).length;
  const countBoth = faces.filter((f) => matchesCondition(f, params.conditionA, params.valueA) && matchesCondition(f, params.conditionB, params.valueB)).length;
  return roundTo4((countA + countB - countBoth) / 6);
}

function describeCondition(condition: Condition, value: number | undefined): string {
  if (condition === "lige") return "et lige tal";
  if (condition === "ulige") return "et ulige tal";
  if (condition === "stoerre-end") return `et tal større end ${value}`;
  if (condition === "mindre-end") return `et tal mindre end ${value}`;
  return `tallet ${value}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityAdditionRuleFamily: ExerciseFamilyDefinition<AdditionRuleParams, DecimalField> = {
  familyId: "probability.addition-rule.v1",
  generatorVersion: "probability-addition-rule-v1",
  supportedLessonCodes: ["HF-MAT-C-22-11"],
  requiredConcepts: ["additionsregel-for-sandsynlighed", "gensidigt-udelukkende-udfald", "undgaa-dobbelttaelling"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): AdditionRuleParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.addition-rule.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, independentUnionProbability(params), 0.0001, "probability.addition-rule.v1");
  },

  buildPromptDa(params) {
    if (params.scenario === "disjoint") {
      return `Et lykkehjul har sandsynligheden ${formatNumberDa(params.partsA / 10)} for ${params.nameA} og ${formatNumberDa(params.partsB / 10)} for ${params.nameB}. Vi drejer hjulet én gang. Find sandsynligheden for, at resultatet enten er ${params.nameA} eller ${params.nameB}.`;
    }
    const descA = describeCondition(params.conditionA, params.valueA);
    const descB = describeCondition(params.conditionB, params.valueB);
    return `Vi kaster en fair terning. Hændelse A: terningen viser ${descA}. Hændelse B: terningen viser ${descB}. Find sandsynligheden for, at A eller B indtræffer.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.scenario === "disjoint") {
      return { kind: "decimal", expected: roundTo4(params.partsA / 10 + params.partsB / 10), decimalPlaces: 2, absoluteTolerance: 0.005 };
    }
    const faces = [1, 2, 3, 4, 5, 6];
    const unionCount = faces.filter((f) => matchesCondition(f, params.conditionA, params.valueA) || matchesCondition(f, params.conditionB, params.valueB)).length;
    return { kind: "decimal", expected: roundTo4(unionCount / 6), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    if (params.scenario === "disjoint") {
      const pA = params.partsA / 10;
      const pB = params.partsB / 10;
      return `${params.nameA} og ${params.nameB} er gensidigt udelukkende (hjulet stopper kun på én farve). Vi lægger sandsynlighederne sammen: ${formatNumberDa(pA)} + ${formatNumberDa(pB)} = ${formatNumberDa(roundTo4(pA + pB))}.`;
    }
    const faces = [1, 2, 3, 4, 5, 6];
    const outcomesA = faces.filter((f) => matchesCondition(f, params.conditionA, params.valueA));
    const outcomesB = faces.filter((f) => matchesCondition(f, params.conditionB, params.valueB));
    const overlap = outcomesA.filter((f) => outcomesB.includes(f));
    const union = [...new Set([...outcomesA, ...outcomesB])].sort((a, b) => a - b);
    if (overlap.length > 0) {
      return `A = {${outcomesA.join(", ")}}, B = {${outcomesB.join(", ")}}. De overlapper i ${overlap.join(", ")}, så vi kan IKKE blot lægge |A| og |B| sammen — det ville tælle det fælles udfald to gange. I stedet tæller vi de FORSKELLIGE udfald i A eller B: {${union.join(", ")}}, altså ${union.length} udfald blandt 6. P(A eller B) = ${union.length}/6 = ${formatNumberDa(roundTo4(union.length / 6))}.`;
    }
    return `A = {${outcomesA.join(", ")}} og B = {${outcomesB.join(", ")}} er gensidigt udelukkende (ingen fælles udfald), så vi kan lægge deres sandsynligheder sammen: ${outcomesA.length}/6 + ${outcomesB.length}/6 = ${union.length}/6 = ${formatNumberDa(roundTo4(union.length / 6))}.`;
  },

  buildHintsDa(params) {
    if (params.scenario === "disjoint") return ["De to udfald kan ikke indtræffe samtidig — læg deres sandsynligheder sammen."];
    return ["Skriv udfaldene i A og i B op hver for sig, og tjek om nogle udfald er med i BEGGE — dem må du kun tælle én gang, når du finder A eller B."];
  },

  boundaryParams() {
    return [
      { scenario: "disjoint", nameA: "rød", nameB: "grøn", partsA: 3, partsB: 2 }, // manuscript 22-11: 0.3+0.2=0.5
      { scenario: "die-events", conditionA: "lige", conditionB: "stoerre-end", valueB: 4 }, // manuscript 22-11: A∪B={2,4,5,6}, P=4/6≈0.667 (overlap at 6)
      { scenario: "die-events", conditionA: "lig-med", valueA: 1, conditionB: "lig-med", valueB: 6 }, // manuscript's own "prøv selv": ener eller sekser, disjoint, P=2/6≈0.333
    ];
  },
};
