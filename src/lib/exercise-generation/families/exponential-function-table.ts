import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * exponential-function.table-complete.v1 — HF-MAT-C-11-07
 * ("Eksponentielle værditabeller"). Directly parallel to
 * `function-table.complete.v1` (HF-MAT-C-09-06) in SHAPE (one blank
 * cell, filled from the forskrift), but exponential-specific in both the
 * fill method (multiply/divide by a, not add/subtract) and the one real
 * misconception this chapter's own manuscript explicitly warns against
 * (treating the table as if it were linear) — unlike that family, which
 * deliberately has NO misconception hook because its own linear table
 * makes "continue the pattern" always correct, this one's hook has real
 * teeth. `a` is restricted to a curated set of exact rationals with small
 * denominators (never a messier fraction), and b is always chosen so
 * every cell across x=0..4 is an exact integer — a deliberate
 * simplification over that family's own wider random x-range, so the
 * table never has to show an ugly repeating decimal. 1,5 (the
 * manuscript's own worked example, b=80) is included; `validateParams`
 * checks the integer-cell property GENERICALLY (by recomputing every
 * cell), rather than hardcoding which `a` values are "allowed", so a
 * wrong (a,b) combination is caught the same way regardless of which
 * curated factor it came from.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ExponentialTableParams = { b: number; a: number; blankIndex: number };

const X_VALUES = [0, 1, 2, 3, 4] as const;

// Each entry: [a, the smallest denominator b must be a multiple of so
// every cell x=0..4 stays an exact integer]. 1,5=3/2 and 0,5=1/2 both
// need denominator 2 (to the 4th power, 16); 2 and 3 are already
// integers and need no divisibility constraint (denominator 1).
const CURATED_FACTORS = [
  { a: 2, minBStep: 1 },
  { a: 3, minBStep: 1 },
  { a: 0.5, minBStep: 16 },
  { a: 1.5, minBStep: 16 },
] as const;

function buildCandidate(rng: Rng): ExponentialTableParams {
  const { a, minBStep } = pick(rng, CURATED_FACTORS);
  const b = randInt(rng, 1, 10) * minBStep * (minBStep === 1 ? 5 : 1);
  const blankIndex = randInt(rng, 0, 4);
  return { b, a, blankIndex };
}

function evaluate(params: ExponentialTableParams, x: number): number {
  return params.b * Math.pow(params.a, x);
}

function validateParams(params: ExponentialTableParams): string[] {
  const issues: string[] = [];
  if (params.b <= 0 || !Number.isInteger(params.b)) issues.push("b must be a positive integer");
  if (!CURATED_FACTORS.some((f) => f.a === params.a)) issues.push("a must be one of the curated clean factors");
  if (params.blankIndex < 0 || params.blankIndex > 4) issues.push("blankIndex must be within the table");
  for (const x of X_VALUES) {
    const value = evaluate(params, x);
    if (!Number.isInteger(value) || !Number.isFinite(value)) issues.push(`f(${x})=${value} is not an exact integer — b is not divisible enough for a=${params.a}`);
  }
  return issues;
}

function formatFactorDa(a: number): string {
  return a.toString().replace(".", ",");
}

function formatTable(params: ExponentialTableParams): string {
  const xRow = X_VALUES.map((x) => String(x)).join("  |  ");
  const fRow = X_VALUES.map((x, i) => (i === params.blankIndex ? "?" : String(evaluate(params, x)))).join("  |  ");
  return `x:    ${xRow}\nf(x): ${fRow}`;
}

export const exponentialFunctionTableFamily: ExerciseFamilyDefinition<ExponentialTableParams, DecimalField> = {
  familyId: "exponential-function.table-complete.v1",
  generatorVersion: "exponential-function-table-complete-v1",
  supportedLessonCodes: ["HF-MAT-C-11-07"],
  requiredConcepts: ["gang-eller-dividér-med-a", "forhold-konstant-ikke-forskel"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialTableParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.table-complete.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const blankX = X_VALUES[params.blankIndex];
    return verifyNumericExpressionValue(`${params.b}*${params.a}^${blankX}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    const blankX = X_VALUES[params.blankIndex];
    return `Funktionen f er givet ved f(x) = ${params.b}·${formatFactorDa(params.a)}^x. Udfyld den manglende celle i værditabellen (x = ${blankX}):\n${formatTable(params)}`;
  },

  buildAnswerKey(params): DecimalField {
    const blankX = X_VALUES[params.blankIndex];
    return { kind: "decimal", expected: evaluate(params, blankX), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const blankX = X_VALUES[params.blankIndex];
    const value = evaluate(params, blankX);
    if (params.blankIndex === 0) {
      return `f(0) = ${params.b}·${formatFactorDa(params.a)}⁰ = ${params.b}·1 = ${value}.`;
    }
    const prevValue = evaluate(params, blankX - 1);
    return `Hver celle findes ved at gange nabocellen til venstre med fremskrivningsfaktoren ${formatFactorDa(params.a)}: ${prevValue}·${formatFactorDa(params.a)} = ${value}.`;
  },

  buildHintsDa(params) {
    return [`Gang nabocellen til venstre med fremskrivningsfaktoren ${formatFactorDa(params.a)} — beregn ikke hele potensen forfra, hvis du allerede kender en nærliggende celle.`];
  },

  // The lesson's own central warning: treating the table as linear and
  // adding/subtracting a constant DIFFERENCE instead of multiplying by a
  // constant RATIO. Only reported when that gives a genuinely different
  // (and therefore detectable) value than the real answer.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.blankIndex === 0) return undefined; // no neighboring difference to misapply at the very first cell
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const blankX = X_VALUES[params.blankIndex];
    const correct = evaluate(params, blankX);
    // The constant difference seen between the FIRST two filled cells —
    // what a student treating the table as linear would add each step.
    const constantDiff = evaluate(params, 1) - evaluate(params, 0);
    const linearGuess = evaluate(params, blankX - 1) + constantDiff;
    if (linearGuess === correct) return undefined;
    if (Math.abs(num - linearGuess) < 1e-9) {
      return `Det ligner, du har LAGT en fast værdi til nabocellen (som i en lineær tabel) i stedet for at GANGE med fremskrivningsfaktoren ${formatFactorDa(params.a)}. I en eksponentiel tabel er FORHOLDET mellem nabocellerne konstant, ikke forskellen.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { b: 80, a: 1.5, blankIndex: 2 }, // the manuscript's own worked example: 80, 120, 180, 270, 405
      { b: 160, a: 0.5, blankIndex: 4 },
    ];
  },
};
