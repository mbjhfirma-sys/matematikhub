import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { evaluateNumericExpression, type ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation, verifyExpressionEquivalence } from "../quality/reference-checks";

/**
 * linear-function.equation-from-slope-point.v1 — HF-MAT-C-10-10
 * ("Bestemmelse af forskrift ud fra hældning og ét punkt"). The
 * back-substitution step itself is identical to
 * `linear-function.intercept-from-point.v1`'s own computation, but this
 * lesson's own expected deliverable is the FULL forskrift as the stated
 * answer (an `ExpressionField`, matching
 * `linear-function.equation-from-two-points.v1`'s own answer shape), not
 * b alone — a genuinely different answer shape from that family, which
 * is why it stays its own family rather than an extension.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type EquationFromSlopePointParams = { a: number; x1: number; y1: number; b: number };

function buildCandidate(rng: Rng): EquationFromSlopePointParams {
  let a = randInt(rng, -6, 6);
  if (a === 0) a = 3;
  let x1 = randInt(rng, -5, 5);
  if (x1 === 0) x1 = 2;
  const b = randInt(rng, -10, 10);
  const y1 = a * x1 + b;
  return { a, x1, y1, b };
}

function validateParams(params: EquationFromSlopePointParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.x1 === 0) issues.push("x1 must be nonzero — otherwise b is trivially the given y1, not a back-substitution");
  if (params.y1 !== params.a * params.x1 + params.b) issues.push("y1 must equal a*x1+b exactly");
  if (Math.abs(params.y1) > 50) issues.push("coordinates kept small for a readable prompt");
  return issues;
}

// Parseable form (explicit "*"), used only for the stored answer key and
// for building a comparison expression — never shown to the student.
function forskriftExpression(a: number, b: number): string {
  const term = a === 1 ? "x" : a === -1 ? "-x" : `${a}*x`;
  if (b === 0) return term;
  return b > 0 ? `${term}+${b}` : `${term}-${Math.abs(b)}`;
}

// Human-readable display form ("2x+5", never "2*x+5") — the same
// convention used throughout this family group (e.g. linear-function-
// zero.ts's own lineLabel).
function lineLabel(a: number, b: number): string {
  const term = a === 1 ? "x" : a === -1 ? "−x" : `${a}x`;
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

export const linearFunctionEquationFromSlopePointFamily: ExerciseFamilyDefinition<EquationFromSlopePointParams, ExpressionField> = {
  familyId: "linear-function.equation-from-slope-point.v1",
  generatorVersion: "linear-function-equation-from-slope-point-v1",
  supportedLessonCodes: ["HF-MAT-C-10-10"],
  requiredConcepts: ["tilbagesubstitution-for-b", "fuld-forskrift"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction", "independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): EquationFromSlopePointParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.equation-from-slope-point.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const atX1 = evaluateNumericExpression(answerKey.expected.replace(/x/g, `(${params.x1})`));
    if (atX1 === null) return { ok: false, detail: "could not independently evaluate the claimed forskrift at x1" };
    return verifyByRecomputation(params.y1, atX1, 1e-9, "equation-from-slope-point at x1");
  },

  buildPromptDa(params) {
    return `En lineær funktion har hældningskoefficienten a = ${params.a} og går gennem punktet (${params.x1}, ${params.y1}). Bestem den fulde forskrift f(x) = ax+b.`;
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: forskriftExpression(params.a, params.b) };
  },

  buildExplanationDa(params) {
    const ax1 = params.a * params.x1;
    const ax1Display = ax1 < 0 ? `(${ax1})` : `${ax1}`;
    return (
      `Indsæt punktet i f(x) = ax+b: ${params.y1} = ${params.a} · ${params.x1} + b, altså ${params.y1} = ${ax1} + b. ` +
      `Så er b = ${params.y1} − ${ax1Display} = ${params.b}. Forskriften er f(x) = ${lineLabel(params.a, params.b)}.`
    );
  },

  buildHintsDa(params) {
    return [`Indsæt x = ${params.x1} og f(x) = ${params.y1} i forskriften f(x) = ${params.a}x+b, og isolér b.`];
  },

  // A plausible specific slip: using the given point's y-coordinate
  // directly as b, instead of back-substituting — the resulting
  // (wrong) forskrift would be f(x)=ax+y1.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (typeof studentValue !== "string" || !studentValue.trim()) return undefined;
    if (params.y1 === params.b) return undefined;
    // Symbolic equivalence (the same engine actual grading uses), not a
    // string match — a student can type "2x+9", "9+2x" or "2*x+9" and all
    // three must be recognized as the same wrong forskrift.
    const wrongExpr = forskriftExpression(params.a, params.y1);
    if (!verifyExpressionEquivalence(studentValue, wrongExpr).ok) return undefined;
    return `Det ligner, du har brugt punktets y-koordinat (${params.y1}) direkte som b — b er funktionsværdien ved x=0, ikke nødvendigvis ved det oplyste punkt. Indsæt punktet i f(x)=ax+b, og isolér b.`;
  },

  boundaryParams() {
    return [
      { a: 1, x1: 3, y1: 8, b: 5 },
      { a: -1, x1: 2, y1: 3, b: 5 },
    ];
  },
};
