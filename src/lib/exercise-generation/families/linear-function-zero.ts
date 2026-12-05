import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.zero.v1 — HF-MAT-C-10-13 ("Nulpunkt for en lineær
 * funktion"). The manuscript's own worked method is "set the forskrift
 * equal to 0 and solve for x" — this constructs a and the INTENDED zero
 * x0 first (both integers), then derives b=-a·x0, so the zero is always
 * exact, never a messy fraction, exactly like linear-function-slope.ts's
 * own a-first construction for the same reason.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type LinearFunctionZeroParams = { a: number; b: number; x0: number };

function buildCandidate(rng: Rng): LinearFunctionZeroParams {
  let a = randInt(rng, -6, 6);
  if (a === 0) a = 3;
  const x0 = randInt(rng, -8, 8);
  const b = -a * x0;
  return { a, b, x0 };
}

function validateParams(params: LinearFunctionZeroParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero — a constant function has no single zero");
  if (params.a * params.x0 + params.b !== 0) issues.push("x0 must actually satisfy a*x0+b=0");
  if (Math.abs(params.b) > 60) issues.push("b kept small for a readable prompt");
  return issues;
}

function coefficientTerm(a: number): string {
  if (a === 1) return "x";
  if (a === -1) return "−x";
  return `${a}x`;
}

function lineLabel(a: number, b: number): string {
  const term = coefficientTerm(a);
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

export const linearFunctionZeroFamily: ExerciseFamilyDefinition<LinearFunctionZeroParams, DecimalField> = {
  familyId: "linear-function.zero.v1",
  generatorVersion: "linear-function-zero-v1",
  supportedLessonCodes: ["HF-MAT-C-10-13"],
  requiredConcepts: ["nulpunkt", "loese-ligningen-ax-plus-b-lig-nul"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): LinearFunctionZeroParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.zero.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`-(${params.b})/(${params.a})`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `Bestem nulpunktet for funktionen f(x) = ${lineLabel(params.a, params.b)}.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.x0, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const bDisplay = params.b < 0 ? `(${params.b})` : `${params.b}`;
    return `Sæt forskriften lig med 0: ${lineLabel(params.a, params.b)} = 0. Træk ${bDisplay} fra på begge sider: ${coefficientTerm(params.a)} = ${-params.b}. Dividér med ${params.a}: x = ${-params.b}/${params.a} = ${params.x0}.`;
  },

  buildHintsDa() {
    return ["Sæt forskriften f(x) lig med 0, og isolér x: træk b fra på begge sider, og dividér derefter med a."];
  },

  // A plausible specific slip: forgetting to divide by a (stopping at
  // ax=-b and reporting -b itself as the zero).
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const forgotDivision = -params.b;
    if (forgotDivision === params.x0) return undefined;
    if (Math.abs(num - forgotDivision) < 1e-9) {
      return `Det ligner, du har glemt at dividere med a til sidst — du skal nå frem til ${params.a}x = ${forgotDivision}, og SÅ dividere begge sider med ${params.a}.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 1, b: 0, x0: 0 },
      { a: -1, b: 0, x0: 0 },
      { a: 5, b: -5, x0: 1 },
    ];
  },
};
