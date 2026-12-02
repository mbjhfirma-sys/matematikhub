import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { gcd, type ExactFractionAnswerKey } from "@/lib/math/fraction";
import { verifyExactFraction } from "../quality/reference-checks";

/**
 * fraction-algebra.simplify.v1 — HF-MAT-C-02-07 ("Brøker med bogstaver").
 * Generates (coeffNumerator·x)/coeffDenominator, unreduced, matching the
 * manuscript's own "6x/9 = 2x/3" example. Deliberately scoped to x
 * appearing in the NUMERATOR only, never the denominator — the
 * manuscript's harder case ("6x/3x = 2 (gyldigt for x ≠ 0)", where x
 * cancels away entirely) needs a domain restriction (x ≠ 0) the current
 * `ExactFractionAnswerKey` shape has no way to express, so it is left out
 * of this version rather than silently mishandled — a scoped boundary
 * documented here the same way `basic-arithmetic.ts` documents its own
 * "never both negative" boundary.
 *
 * The answer key reuses `ExactFractionAnswerKey` for the coefficient pair
 * — the student enters the reduced coefficient of x (numerator) and the
 * reduced constant denominator, e.g. "2/3" for 2x/3.
 */

export type FractionAlgebraParams = { coeffNumerator: number; coeffDenominator: number };

function coprimePair(rng: Rng): { n: number; d: number } {
  for (let attempt = 0; attempt < 30; attempt++) {
    const d = randInt(rng, 2, 9);
    const n = randInt(rng, 1, 9);
    if (gcd(n, d) === 1) return { n, d };
  }
  return { n: 1, d: 2 }; // practically unreachable, but keeps generateParams total
}

function buildCandidate(rng: Rng): FractionAlgebraParams {
  const base = coprimePair(rng);
  const factor = randInt(rng, 2, 6);
  return { coeffNumerator: base.n * factor, coeffDenominator: base.d * factor };
}

function validateParams(params: FractionAlgebraParams): string[] {
  const issues: string[] = [];
  if (params.coeffDenominator <= 0) issues.push("coeffDenominator must be positive");
  if (params.coeffNumerator <= 0) issues.push("coeffNumerator must be positive");
  if (issues.length > 0) return issues;
  if (gcd(params.coeffNumerator, params.coeffDenominator) === 1) issues.push("already fully reduced — nothing to simplify");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const fractionAlgebraSimplifyFamily: ExerciseFamilyDefinition<FractionAlgebraParams, ExactFractionAnswerKey> = {
  familyId: "fraction-algebra.simplify.v1",
  generatorVersion: "fraction-algebra-v1",
  supportedLessonCodes: ["HF-MAT-C-02-07"],
  requiredConcepts: ["forkorte-algebraisk-broek", "faktor-vs-led"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FractionAlgebraParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-algebra.simplify.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, params.coeffNumerator, params.coeffDenominator, true);
  },

  buildPromptDa(params) {
    return `Forkort den algebraiske brøk mest muligt: (${params.coeffNumerator}x)/${params.coeffDenominator}. Skriv svaret som koefficienten til x i tælleren og tallet i nævneren (fx "2/3" for udtrykket 2x/3).`;
  },

  buildAnswerKey(params): ExactFractionAnswerKey {
    const divisor = gcd(params.coeffNumerator, params.coeffDenominator);
    return { kind: "exact-fraction", numerator: params.coeffNumerator / divisor, denominator: params.coeffDenominator / divisor };
  },

  buildExplanationDa(params) {
    const divisor = gcd(params.coeffNumerator, params.coeffDenominator);
    const reducedNumerator = params.coeffNumerator / divisor;
    const reducedDenominator = params.coeffDenominator / divisor;
    // x is checked at the REDUCED denominator's own value, which always
    // makes both the original and the reduced expression evaluate to the
    // exact same whole number (coeffNumerator·x/coeffDenominator at
    // x = reducedDenominator = coeffNumerator·reducedDenominator/coeffDenominator
    // = reducedNumerator, by construction) — a clean check every time,
    // not dependent on luck the way a fixed x = 6 would be.
    const checkX = reducedDenominator;
    return `Tæller og nævner har fælles faktor ${divisor} (begge er tal, ikke led, så det er en gyldig forkortelse). (${params.coeffNumerator}x)/${params.coeffDenominator} = ${reducedNumerator}x/${reducedDenominator}. Tjek med x=${checkX}: det oprindelige udtryk giver (${params.coeffNumerator}×${checkX})/${params.coeffDenominator} = ${reducedNumerator}, og det forkortede udtryk giver ${reducedNumerator}×${checkX}/${reducedDenominator} = ${reducedNumerator} — samme værdi.`;
  },

  buildHintsDa() {
    return ["Find den største fælles faktor for koefficienten til x i tælleren og tallet i nævneren, og forkort begge dele med den."];
  },
};
