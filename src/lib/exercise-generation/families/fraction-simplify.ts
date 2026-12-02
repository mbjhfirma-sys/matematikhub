import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { gcd, reduceFraction, type ExactFractionAnswerKey } from "@/lib/math/fraction";
import { verifyExactFraction } from "../quality/reference-checks";

/**
 * fraction-simplify.reduce.v1 — HF-MAT-C-02-02 ("Forkortelse og
 * forlængelse af brøker"). Generates an unreduced fraction by taking a
 * coprime base pair and multiplying both terms by a common factor — the
 * exact inverse of what the student must undo. Unlike
 * fraction-meaning.visualize.v1, the EXACT lowest-terms answer is the
 * point of this lesson, so the answer key is `ExactFractionAnswerKey`
 * (term match, not value equivalence) — an equivalent-but-still-unreduced
 * answer must be rejected with feedback saying so, not silently accepted.
 */

export type FractionSimplifyParams = { numerator: number; denominator: number };

function coprimePair(rng: Rng): { n: number; d: number } {
  for (let attempt = 0; attempt < 30; attempt++) {
    const d = randInt(rng, 2, 8);
    const n = randInt(rng, 1, d - 1);
    if (gcd(n, d) === 1) return { n, d };
  }
  return { n: 1, d: 2 }; // practically unreachable, but keeps generateParams total
}

function buildCandidate(rng: Rng): FractionSimplifyParams {
  const base = coprimePair(rng);
  // Factor capped at 4 (max resulting denominator 32) so the fraction-bar
  // visual aid stays legible — a much larger denominator would still
  // grade correctly, but the picture would be too fine-grained to read.
  const factor = randInt(rng, 2, 4);
  return { numerator: base.n * factor, denominator: base.d * factor };
}

function validateParams(params: FractionSimplifyParams): string[] {
  const issues: string[] = [];
  if (params.denominator <= 0) issues.push("denominator must be positive");
  if (params.numerator <= 0) issues.push("numerator must be positive");
  if (issues.length > 0) return issues;
  if (gcd(params.numerator, params.denominator) === 1) issues.push("fraction is already fully reduced — nothing to simplify");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const fractionSimplifyReduceFamily: ExerciseFamilyDefinition<FractionSimplifyParams, ExactFractionAnswerKey> = {
  familyId: "fraction-simplify.reduce.v1",
  generatorVersion: "fraction-simplify-v1",
  supportedLessonCodes: ["HF-MAT-C-02-02"],
  requiredConcepts: ["forkorte-broek", "faelles-divisor"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FractionSimplifyParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-simplify.reduce.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, params.numerator, params.denominator, true);
  },

  buildPromptDa(params) {
    return `Forkort brøken ${params.numerator}/${params.denominator} så meget som muligt.`;
  },

  buildAnswerKey(params): ExactFractionAnswerKey {
    const reduced = reduceFraction({ n: params.numerator, d: params.denominator });
    return { kind: "exact-fraction", numerator: reduced.n, denominator: reduced.d };
  },

  buildExplanationDa(params) {
    const divisor = gcd(params.numerator, params.denominator);
    const reducedNumerator = params.numerator / divisor;
    const reducedDenominator = params.denominator / divisor;
    return `Tæller og nævner har fælles divisor ${divisor}. ${params.numerator}/${params.denominator} = ${reducedNumerator}/${reducedDenominator} (divideret med ${divisor}).`;
  },

  buildHintsDa() {
    return ["Find det største tal, som går op i både tæller og nævner, og dividér begge dele med det."];
  },
};
