import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.intercept-from-point.v1 — HF-MAT-C-10-03
 * ("Begyndelsesværdien b"). Deliberately NOT "read b off a graph at
 * x = 0" (that's HF-MAT-C-10-05's own, visually distinct skill) — this is
 * the algebraic back-substitution version: given a and a point that is
 * NOT the y-intercept itself, isolate b from f(x) = ax + b. x is never
 * generated as 0, since that would trivially give b = y without needing
 * the substitution step this lesson actually teaches.
 *
 * Also supports HF-MAT-C-10-08 ("Beregning af begyndelsesværdien"): that
 * lesson's manuscript teaches the identical back-substitution step as a
 * reinforcement right before HF-MAT-C-10-09/10-10 compose it into
 * "determine the whole forskrift". Appended at the END of
 * supportedLessonCodes deliberately — computeFamilyContentHash only
 * hashes supportedLessonCodes[0]'s lesson context, so this stays additive
 * and does not disturb the existing HF-MAT-C-10-03 approval.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type InterceptFromPointParams = { a: number; x: number; y: number; b: number };

function buildCandidate(rng: Rng): InterceptFromPointParams {
  let a = randInt(rng, -5, 5);
  if (a === 0) a = 2;
  let x = randInt(rng, -5, 5);
  if (x === 0) x = 1;
  const b = randInt(rng, -10, 10);
  const y = a * x + b;
  return { a, x, y, b };
}

function validateParams(params: InterceptFromPointParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.x === 0) issues.push("x must be nonzero — otherwise b is trivially the given y, not a back-substitution");
  if (params.y !== params.a * params.x + params.b) issues.push("y must equal a*x+b exactly");
  if (Math.abs(params.y) > 50) issues.push("coordinates kept small for a readable prompt");
  return issues;
}

export const linearFunctionInterceptFromPointFamily: ExerciseFamilyDefinition<InterceptFromPointParams, DecimalField> = {
  familyId: "linear-function.intercept-from-point.v1",
  generatorVersion: "linear-function-intercept-from-point-v1",
  supportedLessonCodes: ["HF-MAT-C-10-03", "HF-MAT-C-10-08"],
  requiredConcepts: ["begyndelsesvaerdi", "indsaettelse-i-forskrift"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterceptFromPointParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.intercept-from-point.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.y}-(${params.a}*${params.x})`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `En lineær funktion har hældningskoefficienten a = ${params.a} og går gennem punktet (${params.x}, ${params.y}). Bestem begyndelsesværdien b.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.b, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const ax = params.a * params.x;
    // Confirmed readability defect: "b = y − ax" showed as e.g.
    // "b = -8 − -5" when ax is negative — the "−" subtraction operator
    // directly touching ax's own bare "-5" reads as two sign characters
    // in a row. Parenthesizing a negative ax avoids the clash.
    const axDisplay = ax < 0 ? `(${ax})` : `${ax}`;
    return `Indsæt punktet i forskriften f(x) = ax + b: ${params.y} = ${params.a} · ${params.x} + b, altså ${params.y} = ${ax} + b. Så er b = ${params.y} − ${axDisplay} = ${params.b}.`;
  },

  buildHintsDa(params) {
    return [`Indsæt x = ${params.x} og f(x) = ${params.y} i forskriften f(x) = ax + b, og isolér b.`];
  },

  // A plausible specific slip: forgetting to multiply a by x, i.e.
  // computing b = y - a instead of b = y - a*x. Only reported when that
  // actually gives a different value than the real answer.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const forgotMultiply = params.y - params.a;
    if (forgotMultiply === params.b) return undefined;
    if (Math.abs(num - forgotMultiply) < 1e-9) {
      return `Det ligner, du har trukket a fra uden at gange med x først — det skal være b = ${params.y} − (${params.a} · ${params.x}), ikke b = ${params.y} − ${params.a}.`;
    }
    return undefined;
  },
};
