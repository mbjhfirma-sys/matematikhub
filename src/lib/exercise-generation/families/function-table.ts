import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * function-table.complete.v1 — HF-MAT-C-09-06 ("Værditabeller"). Shows a
 * value table with one cell deliberately left blank; the student must
 * compute it from the forskrift — never by continuing the pattern from
 * neighboring cells, which the manuscript explicitly warns is unsafe for
 * a non-linear function. To make that warning concrete rather than just
 * stated, every instance shows at least 4 OTHER filled columns around the
 * blank one, so a student who tries "just continue the pattern" sees a
 * real, visible, numeric table to be tempted by.
 */
export type FunctionTableParams = { a: number; b: number; xValues: readonly number[]; blankIndex: number };

function buildCandidate(rng: Rng): FunctionTableParams {
  let a = randInt(rng, -3, 3);
  if (a === 0) a = 2;
  const b = randInt(rng, -5, 5);
  const start = randInt(rng, -3, 0);
  const xValues = [start, start + 1, start + 2, start + 3, start + 4] as const;
  const blankIndex = randInt(rng, 0, 4);
  return { a, b, xValues, blankIndex };
}

function validateParams(params: FunctionTableParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.xValues.length !== 5) issues.push("exactly 5 x-values expected");
  for (let i = 1; i < params.xValues.length; i++) {
    if (params.xValues[i] !== params.xValues[i - 1] + 1) issues.push("xValues must be 5 consecutive integers");
  }
  if (params.blankIndex < 0 || params.blankIndex > 4) issues.push("blankIndex must be within the table");
  return issues;
}

function lineLabel(a: number, b: number): string {
  if (b === 0) return `${a}x`;
  return b > 0 ? `${a}x + ${b}` : `${a}x − ${Math.abs(b)}`;
}

function evaluate(params: FunctionTableParams, x: number): number {
  return params.a * x + params.b;
}

function formatTable(params: FunctionTableParams): string {
  const xRow = params.xValues.map((x) => String(x)).join("  |  ");
  const fRow = params.xValues.map((x, i) => (i === params.blankIndex ? "?" : String(evaluate(params, x)))).join("  |  ");
  return `x:    ${xRow}\nf(x): ${fRow}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const functionTableCompleteFamily: ExerciseFamilyDefinition<FunctionTableParams, DecimalField> = {
  familyId: "function-table.complete.v1",
  generatorVersion: "function-table-complete-v1",
  supportedLessonCodes: ["HF-MAT-C-09-06"],
  requiredConcepts: ["vaerditabel-fra-forskrift", "hver-celle-beregnes-fra-forskriften-ikke-moenster"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionTableParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-table.complete.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const blankX = params.xValues[params.blankIndex];
    return verifyNumericExpressionValue(`${params.a}*${blankX}+${params.b}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    const blankX = params.xValues[params.blankIndex];
    return `Funktionen f er givet ved f(x) = ${lineLabel(params.a, params.b)}. Udfyld den manglende celle i værditabellen (x = ${blankX}):\n${formatTable(params)}`;
  },

  buildAnswerKey(params): DecimalField {
    const blankX = params.xValues[params.blankIndex];
    return { kind: "decimal", expected: evaluate(params, blankX), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const blankX = params.xValues[params.blankIndex];
    const value = evaluate(params, blankX);
    return `f(${blankX}) = ${params.a}·(${blankX})${params.b >= 0 ? "+" : ""}${params.b} = ${value}. Cellen skal beregnes fra forskriften — ikke bare ved at fortsætte mønstret fra nabocellerne.`;
  },

  buildHintsDa(params) {
    const blankX = params.xValues[params.blankIndex];
    return [`Indsæt x = ${blankX} i forskriften f(x) = ${lineLabel(params.a, params.b)} og beregn f(${blankX}) — brug ikke mønstret fra de andre celler.`];
  },

  // No buildMisconceptionFeedbackDa here, deliberately: this family is
  // linear-only (a clean, well-defined numeric answer), and for a truly
  // linear forskrift, "continue the neighboring cells' pattern" always
  // gives the SAME correct answer (verified: a*(x±1)+b == a*x+b ± a,
  // always exact) — the lesson's own "don't trust the pattern" warning
  // only has real teeth for a non-linear function, which this family
  // doesn't generate. A hook that can structurally never fire would be
  // dead code, not a real safeguard.
};
