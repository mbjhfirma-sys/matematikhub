import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * root-meaning.square-root.v1 (HF-MAT-C-03-04) and root-meaning.nth-root.v1
 * (HF-MAT-C-03-05) — both scoped to PERFECT roots only (the radicand is
 * always exactly k^order for some integer k), matching each lesson's own
 * `expectedAbilities` ("beregne kvadratroden af et perfekt kvadrat" /
 * "beregne en kubikrod eller n'te rod af et tal"). The manuscript's own
 * squeeze-between-two-integers ESTIMATION method for non-perfect roots
 * (its own `calculationMethodsTaught`, not an `expectedAbilities` item) is
 * deliberately left for a later version — documented here, not silently
 * dropped, the same way `fraction-algebra.simplify.v1` documents its own
 * x-in-denominator scope limit.
 */

export type SquareRootParams = { radicand: number };

function buildSquareRootCandidate(rng: Rng): SquareRootParams {
  const k = randInt(rng, 2, 12);
  return { radicand: k * k };
}

function validateSquareRootParams(params: SquareRootParams): string[] {
  const root = Math.sqrt(params.radicand);
  return Number.isInteger(root) && root >= 2 ? [] : ["radicand must be a perfect square of an integer >= 2"];
}

const MAX_GENERATION_ATTEMPTS = 20;

export const rootMeaningSquareRootFamily: ExerciseFamilyDefinition<SquareRootParams, DecimalField> = {
  familyId: "root-meaning.square-root.v1",
  generatorVersion: "root-meaning-square-root-v1",
  supportedLessonCodes: ["HF-MAT-C-03-04"],
  requiredConcepts: ["kvadratrod", "ikke-negativ-vaerdi"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SquareRootParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildSquareRootCandidate(rng);
      if (validateSquareRootParams(candidate).length === 0) return candidate;
    }
    throw new Error("root-meaning.square-root.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateSquareRootParams,

  // The inverse relationship as the oracle: squaring the claimed root
  // (plain multiplication, not Math.sqrt) must give back the radicand.
  referenceCheck(params, answerKey) {
    return verifyByRecomputation(params.radicand, answerKey.expected * answerKey.expected, 1e-9, "root-meaning.square-root: claimed root squared");
  },

  buildPromptDa(params) {
    return `Beregn: √${params.radicand}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.sqrt(params.radicand), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const root = Math.sqrt(params.radicand);
    return `√${params.radicand} = ${root}, fordi ${root}·${root} = ${params.radicand}.`;
  },

  buildHintsDa() {
    return ["Find det ikke-negative tal, som ganget med sig selv giver tallet under rodtegnet."];
  },
};

export type NthRootParams = { order: 3 | 4; radicand: number; result: number };

function buildNthRootCandidate(rng: Rng): NthRootParams {
  const order = pick(rng, [3, 4] as const);
  if (order === 4) {
    const result = randInt(rng, 2, 6);
    return { order, result, radicand: Math.pow(result, 4) };
  }
  const magnitude = randInt(rng, 2, 6);
  const result = pick(rng, [magnitude, -magnitude]);
  return { order, result, radicand: Math.pow(result, 3) };
}

function validateNthRootParams(params: NthRootParams): string[] {
  const issues: string[] = [];
  if (params.order === 4 && params.result < 2) issues.push("a 4th root's result must be non-negative (even order)");
  if (Math.abs(params.result) < 2) issues.push("result magnitude must be at least 2");
  if (Math.pow(params.result, params.order) !== params.radicand) issues.push("radicand does not match result^order");
  return issues;
}

const rootSymbol: Record<3 | 4, string> = { 3: "³√", 4: "⁴√" };

export const rootMeaningNthRootFamily: ExerciseFamilyDefinition<NthRootParams, DecimalField> = {
  familyId: "root-meaning.nth-root.v1",
  generatorVersion: "root-meaning-nth-root-v1",
  supportedLessonCodes: ["HF-MAT-C-03-05"],
  requiredConcepts: ["kubikrod", "nte-rod", "lige-og-ulige-rod"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): NthRootParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildNthRootCandidate(rng);
      if (validateNthRootParams(candidate).length === 0) return candidate;
    }
    throw new Error("root-meaning.nth-root.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateNthRootParams,

  // Same inverse-relationship oracle as the square-root family above,
  // generalized to order 3/4: raising the claimed result back to the
  // power must reproduce the radicand.
  referenceCheck(params, answerKey) {
    return verifyByRecomputation(params.radicand, Math.pow(answerKey.expected, params.order), 1e-9, `root-meaning.nth-root: claimed result^${params.order}`);
  },

  buildPromptDa(params) {
    const radicandText = params.radicand < 0 ? `(${params.radicand})` : `${params.radicand}`;
    return `Beregn: ${rootSymbol[params.order]}${radicandText}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.result, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const repeated = Array.from({ length: params.order }, () => `${params.result}`).join("·");
    const radicandText = params.radicand < 0 ? `(${params.radicand})` : `${params.radicand}`;
    const base = `${rootSymbol[params.order]}${radicandText} = ${params.result}, fordi ${repeated} = ${params.radicand}.`;
    return params.result < 0 ? `${base} En ulige rod af et negativt tal er reel og negativ.` : base;
  },

  buildHintsDa(params) {
    return [`Find det tal, som ${params.order === 3 ? "ganget med sig selv tre gange" : "opløftet i 4. potens"} giver tallet under rodtegnet.`];
  },
};
