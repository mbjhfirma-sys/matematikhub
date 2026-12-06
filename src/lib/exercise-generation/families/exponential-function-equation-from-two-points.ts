import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { evaluateNumericExpression, type ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * exponential-function.equation-from-two-points.v1 — HF-MAT-C-11-11
 * ("Bestemmelse af forskrift ud fra to punkter"). The composite skill:
 * a via HF-MAT-C-11-09's own n-th-root step, then b via HF-MAT-C-11-10's
 * own back-substitution step, stated together as the full forskrift —
 * directly parallel to `linear-function.equation-from-two-points.v1`
 * (HF-MAT-C-10-09), an `ExpressionField` answer (the student types the
 * whole "b*a^x", graded by the same symbolic-equivalence engine every
 * other expression family uses) rather than two separate numeric
 * fields. `a` is drawn from a curated set of exact rationals and `b`
 * chosen generously divisible, so both points are always exact, clean
 * integers — `generateParams` retries otherwise.
 */

const MAX_GENERATION_ATTEMPTS = 60;

export type ExponentialEquationFromTwoPointsParams = { x1: number; y1: number; x2: number; y2: number; a: number; b: number };

const CURATED_FACTORS = [2, 3, 0.5, 1.5] as const;

function buildCandidate(rng: Rng): ExponentialEquationFromTwoPointsParams {
  const a = pick(rng, CURATED_FACTORS);
  const dx = randInt(rng, 1, 3);
  const x1 = randInt(rng, -2, 2);
  const x2 = x1 + dx;
  // a=0,5/1,5 (denominator 2) need b generously divisible so BOTH y1 and
  // y2 stay exact integers regardless of x1's sign; a=2/3 need no such margin.
  const b = a === 2 || a === 3 ? randInt(rng, 2, 20) : randInt(rng, 1, 6) * 48;
  const y1 = b * Math.pow(a, x1);
  const y2 = b * Math.pow(a, x2);
  return { x1, y1, x2, y2, a, b };
}

function validateParams(params: ExponentialEquationFromTwoPointsParams): string[] {
  const issues: string[] = [];
  if (params.x1 >= params.x2) issues.push("x1 must be strictly less than x2");
  if (params.y1 <= 0 || params.y2 <= 0) issues.push("both y-values must be positive");
  if (!Number.isInteger(params.y1) || !Number.isInteger(params.y2)) issues.push("both y-values must be exact integers for a readable prompt");
  const expectedY1 = params.b * Math.pow(params.a, params.x1);
  const expectedY2 = params.b * Math.pow(params.a, params.x2);
  if (Math.abs(params.y1 - expectedY1) > 1e-6 * Math.max(1, Math.abs(expectedY1))) issues.push("y1 must equal b*a^x1, within floating-point tolerance");
  if (Math.abs(params.y2 - expectedY2) > 1e-6 * Math.max(1, Math.abs(expectedY2))) issues.push("y2 must equal b*a^x2, within floating-point tolerance");
  if (params.y1 > 5000 || params.y2 > 5000) issues.push("coordinates kept to a readable size");
  return issues;
}

function forskriftExpression(b: number, a: number): string {
  return `${b}*${a}^x`;
}

function lineLabelDa(b: number, a: number): string {
  return `${b}·${a.toString().replace(".", ",")}^x`;
}

export const exponentialFunctionEquationFromTwoPointsFamily: ExerciseFamilyDefinition<ExponentialEquationFromTwoPointsParams, ExpressionField> = {
  familyId: "exponential-function.equation-from-two-points.v1",
  generatorVersion: "exponential-function-equation-from-two-points-v1",
  supportedLessonCodes: ["HF-MAT-C-11-11"],
  requiredConcepts: ["bestem-a-saa-b-eksponentiel", "fuld-eksponentiel-forskrift"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction", "independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialEquationFromTwoPointsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.equation-from-two-points.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Evaluates the claimed forskrift at BOTH given points independently
  // (substituting into the parsed expression) and checks it reproduces
  // both y-coordinates — the same discipline `linear-function.
  // equation-from-two-points.v1`'s own referenceCheck already uses.
  // Substituting x with a `{}`-braced value, not a `(...)`-wrapped one —
  // the forskrift's exponent is `^x`, and the compute-engine LaTeX parser
  // rejects `^(...)` outright (regardless of sign), while `^{...}` is the
  // one group form it accepts after `^`.
  referenceCheck(params, answerKey) {
    const atX1 = evaluateNumericExpression(answerKey.expected.replace(/x/g, `{${params.x1}}`));
    if (atX1 === null) return { ok: false, detail: "could not independently evaluate the claimed forskrift at x1" };
    const check1 = verifyByRecomputation(params.y1, atX1, Math.max(1e-6, params.y1 * 1e-6), "exponential equation-from-two-points at x1");
    if (!check1.ok) return check1;
    const atX2 = evaluateNumericExpression(answerKey.expected.replace(/x/g, `{${params.x2}}`));
    if (atX2 === null) return { ok: false, detail: "could not independently evaluate the claimed forskrift at x2" };
    return verifyByRecomputation(params.y2, atX2, Math.max(1e-6, params.y2 * 1e-6), "exponential equation-from-two-points at x2");
  },

  buildPromptDa(params) {
    return `To punkter på grafen for en eksponentiel funktion er P1 = (${params.x1}, ${params.y1}) og P2 = (${params.x2}, ${params.y2}). Bestem den fulde forskrift f(x) = b·a^x.`;
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: forskriftExpression(params.b, params.a) };
  },

  buildExplanationDa(params) {
    const dx = params.x2 - params.x1;
    const ratio = params.y2 / params.y1;
    const rootWord = dx === 1 ? "" : dx === 2 ? "kvadratroden af " : `den ${dx}. rod af `;
    const aPowX1 = Math.pow(params.a, params.x1);
    return (
      `Først a: forholdet y₂/y₁ = ${params.y2}/${params.y1} = ${ratio.toString().replace(".", ",")}, og a = ${rootWord}dette forhold = ${params.a.toString().replace(".", ",")}. ` +
      `Så b: indsæt P1 i f(x)=b·a^x: ${params.y1} = b·${params.a.toString().replace(".", ",")}^${params.x1} = b·${aPowX1.toFixed(6).replace(".", ",")}, så b = ${params.y1}/${aPowX1.toFixed(6).replace(".", ",")} = ${params.b}. ` +
      `Forskriften er f(x) = ${lineLabelDa(params.b, params.a)}. Kontrol med P2: f(${params.x2}) = ${params.y2} ✓.`
    );
  },

  buildHintsDa() {
    return ["Beregn først a ud fra forholdet mellem y-værdierne (tag den rod, der svarer til afstanden mellem x-værdierne), og indsæt derefter ÉT af punkterne i f(x)=b·a^x for at finde b."];
  },

  boundaryParams() {
    return [{ x1: 2, y1: 180, x2: 4, y2: 405, a: 1.5, b: 80 }];
  },
};
