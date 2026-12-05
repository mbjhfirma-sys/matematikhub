import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { evaluateNumericExpression, type ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * linear-function.equation-from-two-points.v1 — HF-MAT-C-10-09
 * ("Bestemmelse af forskrift ud fra to punkter"). The composite skill:
 * a via the topunktsformel (HF-MAT-C-10-06's own step), then b via
 * back-substitution (HF-MAT-C-10-08's own step), stated together as the
 * full forskrift — an `ExpressionField` answer (the student types the
 * whole "ax+b", graded by the same symbolic-equivalence engine
 * `formula-model.from-text.v1`/the algebra families already use), not a
 * single number, since neither prerequisite step alone is this lesson's
 * own actual ask.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type EquationFromTwoPointsParams = { x1: number; y1: number; x2: number; y2: number; a: number; b: number };

function buildCandidate(rng: Rng): EquationFromTwoPointsParams {
  let a = randInt(rng, -6, 6);
  if (a === 0) a = 4;
  const x1 = randInt(rng, -5, 3);
  const dx = randInt(rng, 1, 5);
  const x2 = x1 + dx;
  const b = randInt(rng, -10, 10);
  const y1 = a * x1 + b;
  const y2 = a * x2 + b;
  return { x1, y1, x2, y2, a, b };
}

function validateParams(params: EquationFromTwoPointsParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.x1 === params.x2) issues.push("x1 and x2 must differ");
  if (params.y1 !== params.a * params.x1 + params.b || params.y2 !== params.a * params.x2 + params.b) issues.push("both points must actually lie on f(x)=ax+b");
  if (Math.abs(params.y1) > 40 || Math.abs(params.y2) > 40) issues.push("coordinates kept small for a readable prompt");
  return issues;
}

// Parseable form (explicit "*"), used only for the stored answer key —
// never shown to the student.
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

export const linearFunctionEquationFromTwoPointsFamily: ExerciseFamilyDefinition<EquationFromTwoPointsParams, ExpressionField> = {
  familyId: "linear-function.equation-from-two-points.v1",
  generatorVersion: "linear-function-equation-from-two-points-v1",
  supportedLessonCodes: ["HF-MAT-C-10-09"],
  requiredConcepts: ["topunktsformlen", "tilbagesubstitution-for-b", "fuld-forskrift"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction", "independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): EquationFromTwoPointsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.equation-from-two-points.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Evaluates the claimed forskrift at BOTH given points independently
  // (substituting into the parsed expression, via the same compute-engine
  // path formula-model.ts's own referenceCheck already uses) and checks
  // it reproduces both y-coordinates — catches a wrong a, a wrong b, or
  // a correct a with a wrong b (and vice versa) alike.
  referenceCheck(params, answerKey) {
    const atX1 = evaluateNumericExpression(answerKey.expected.replace(/x/g, `(${params.x1})`));
    if (atX1 === null) return { ok: false, detail: "could not independently evaluate the claimed forskrift at x1" };
    const check1 = verifyByRecomputation(params.y1, atX1, 1e-9, "equation-from-two-points at x1");
    if (!check1.ok) return check1;
    const atX2 = evaluateNumericExpression(answerKey.expected.replace(/x/g, `(${params.x2})`));
    if (atX2 === null) return { ok: false, detail: "could not independently evaluate the claimed forskrift at x2" };
    return verifyByRecomputation(params.y2, atX2, 1e-9, "equation-from-two-points at x2");
  },

  buildPromptDa(params) {
    return `To punkter på grafen for en lineær funktion er P1 = (${params.x1}, ${params.y1}) og P2 = (${params.x2}, ${params.y2}). Bestem den fulde forskrift f(x) = ax+b.`;
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: forskriftExpression(params.a, params.b) };
  },

  buildExplanationDa(params) {
    const dy = params.y2 - params.y1;
    const dx = params.x2 - params.x1;
    const ax1 = params.a * params.x1;
    const ax1Display = ax1 < 0 ? `(${ax1})` : `${ax1}`;
    return (
      `Først a med topunktsformlen: a = (y₂−y₁)/(x₂−x₁) = (${params.y2}−${params.y1})/(${params.x2}−${params.x1}) = ${dy}/${dx} = ${params.a}. ` +
      `Så b: indsæt P1 i f(x)=ax+b: ${params.y1} = ${params.a}·${params.x1}+b, altså ${params.y1} = ${ax1} + b, så b = ${params.y1} − ${ax1Display} = ${params.b}. ` +
      `Forskriften er f(x) = ${lineLabel(params.a, params.b)}. Kontrol med P2: f(${params.x2}) = ${params.y2} ✓.`
    );
  },

  buildHintsDa() {
    return ["Beregn først a med topunktsformlen a = (y₂−y₁)/(x₂−x₁), og indsæt derefter ÉT af punkterne i f(x)=ax+b for at finde b."];
  },

  boundaryParams() {
    return [
      { x1: 2, y1: 8, x2: 5, y2: 20, a: 4, b: 0 },
      { x1: 1, y1: 9, x2: 4, y2: 3, a: -2, b: 11 },
    ];
  },
};
