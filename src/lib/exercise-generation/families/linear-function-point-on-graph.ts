import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.point-on-graph-check.v1 — HF-MAT-C-10-15
 * ("Undersøgelse af et punkt på en graf"). Same design as
 * linear-equation.verify-solution.v1 (HF-MAT-C-05-10): rather than ask
 * for a yes/no judgment directly, the student is asked to compute
 * f(x0) — the actually gradable, computable step the manuscript's own
 * method relies on — and the "ligger punktet på grafen?" conclusion is
 * then stated in the explanation by comparing that result to the given
 * y0. About half the time y0 genuinely equals f(x0) (point IS on the
 * graph); the other half it's a nearby wrong value (point is NOT on the
 * graph) — both are real scenarios the manuscript itself walks through.
 */

export type PointOnGraphParams = { a: number; b: number; x0: number; y0: number };

const MAX_GENERATION_ATTEMPTS = 20;

function fOf(a: number, b: number, x: number): number {
  return a * x + b;
}

function buildCandidate(rng: Rng): PointOnGraphParams {
  let a = randInt(rng, -6, 6);
  if (a === 0) a = 3;
  const b = randInt(rng, -10, 10);
  const x0 = randInt(rng, -8, 8);
  const trueY = fOf(a, b, x0);
  const offsets = [-3, -2, -1, 1, 2, 3];
  const y0 = rng() < 0.5 ? trueY : trueY + offsets[Math.floor(rng() * offsets.length)];
  return { a, b, x0, y0 };
}

function validateParams(params: PointOnGraphParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (Math.abs(params.y0) > 80) issues.push("y0 kept small for a readable prompt");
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

/** The substituted multiplication term for f(x0), e.g. "3·(-2)" or "x0"
 * for a=1 — kept separate from lineLabel so a negative x0 never touches
 * a "·" directly (the same "−14 − −8 reads as two signs" defect
 * linear-function-slope.ts's own buildExplanationDa already guards
 * against, applied here to multiplication instead of subtraction). */
function substitutedTerm(a: number, x0: number): string {
  const x0Display = x0 < 0 ? `(${x0})` : `${x0}`;
  if (a === 1) return x0Display;
  if (a === -1) return `−${x0Display}`;
  return `${a}·${x0Display}`;
}

export const linearFunctionPointOnGraphFamily: ExerciseFamilyDefinition<PointOnGraphParams, DecimalField> = {
  familyId: "linear-function.point-on-graph-check.v1",
  generatorVersion: "linear-function-point-on-graph-v1",
  supportedLessonCodes: ["HF-MAT-C-10-15"],
  requiredConcepts: ["indsaet-x-koordinat-i-forskrift", "sammenlign-med-y-koordinat"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PointOnGraphParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.point-on-graph-check.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.a})*(${params.x0})+(${params.b})`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `En lineær funktion har forskriften f(x) = ${lineLabel(params.a, params.b)}. Beregn f(${params.x0}) for at undersøge, om punktet (${params.x0}, ${params.y0}) ligger på grafen.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: fOf(params.a, params.b, params.x0), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = fOf(params.a, params.b, params.x0);
    const onGraph = value === params.y0;
    const bDisplay = params.b === 0 ? "" : params.b > 0 ? ` + ${params.b}` : ` − ${Math.abs(params.b)}`;
    return (
      `f(${params.x0}) = ${substitutedTerm(params.a, params.x0)}${bDisplay} = ${value}. ` +
      (onGraph
        ? `Det er netop lig med punktets y-koordinat (${params.y0}), så punktet (${params.x0}, ${params.y0}) LIGGER på grafen.`
        : `Punktets y-koordinat er ${params.y0}, og ${value} ≠ ${params.y0}, så punktet (${params.x0}, ${params.y0}) ligger IKKE på grafen — det rigtige punkt ved x = ${params.x0} er (${params.x0}, ${value}).`)
    );
  },

  buildHintsDa() {
    return ["Indsæt punktets x-koordinat i forskriften, og beregn funktionsværdien — sammenlign den bagefter med punktets y-koordinat."];
  },

  boundaryParams() {
    return [
      { a: 1, b: 0, x0: 0, y0: 0 },
      { a: -1, b: 5, x0: 0, y0: 5 },
    ];
  },
};
