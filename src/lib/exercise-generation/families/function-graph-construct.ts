import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { PointAnswerKey } from "@/lib/math/point";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * function-graph.construct.v1 — HF-MAT-C-09-07 ("Fra funktionsforskrift
 * til graf"). Shares `coordinate-system.plot-point.v1`'s own interaction
 * (drag/nudge a point, submit "x,y") but is a genuinely different skill:
 * here the student must first COMPUTE f(targetX) from the forskrift,
 * then place the resulting point — not just copy given coordinates.
 * Deliberately linear-only (the manuscript's own non-linear example,
 * g(x)=x², is there to show WHY you can't just connect points with a
 * straight line — a single-point placement can't test that distinction;
 * it stays a teaching-activity concern, not this family's).
 *
 * Also supports HF-MAT-C-10-11 ("Tegning af lineære funktioner"): that
 * lesson's own "metode 2" is exactly this family's own skill (compute two
 * points from the forskrift, then plot them to draw the line) — the
 * single-point-placement widget has no good way to grade "drew the whole
 * line," but this is the genuine prerequisite computation+placement step,
 * and the existing prompt wording is already lesson-agnostic. Appended at
 * the END of supportedLessonCodes deliberately (computeFamilyContentHash
 * only hashes supportedLessonCodes[0]'s own lesson context), so this stays
 * additive and does not disturb the existing HF-MAT-C-09-07 approval.
 */
export type FunctionGraphConstructParams = { a: number; b: number; targetX: number; targetY: number };

function buildCandidate(rng: Rng): FunctionGraphConstructParams {
  let a = randInt(rng, -3, 3);
  if (a === 0) a = 2;
  const b = randInt(rng, -4, 4);
  const targetX = randInt(rng, -4, 4);
  const targetY = a * targetX + b;
  return { a, b, targetX, targetY };
}

function validateParams(params: FunctionGraphConstructParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.targetY !== params.a * params.targetX + params.b) issues.push("targetY must equal a*targetX+b exactly");
  // The shared point-placement widget's board (`GeneratedPointPlacementExercise.tsx`)
  // clamps every drag/nudge move to its own fixed BOARD_BOUNDS=6, not 8 — a
  // real, previously-shipped bug confirmed here (e.g. a=2,b=0,targetX=4
  // gives targetY=8, asking the student to place a point the widget
  // cannot actually move to). Bound is 6, not 8. Same mistake independently
  // found and fixed in exponential-function.graph-construct.v1.
  if (Math.abs(params.targetY) > 6) issues.push("targetY kept within the board's own small viewBounds");
  return issues;
}

function lineLabel(a: number, b: number): string {
  if (b === 0) return `${a}x`;
  return b > 0 ? `${a}x + ${b}` : `${a}x − ${Math.abs(b)}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const functionGraphConstructFamily: ExerciseFamilyDefinition<FunctionGraphConstructParams, PointAnswerKey> = {
  familyId: "function-graph.construct.v1",
  generatorVersion: "function-graph-construct-v1",
  supportedLessonCodes: ["HF-MAT-C-09-07", "HF-MAT-C-10-11"],
  requiredConcepts: ["fra-forskrift-til-punkt-paa-grafen"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionGraphConstructParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-graph.construct.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.a}*${params.targetX}+${params.b}`, answerKey.y, 1e-9);
  },

  buildPromptDa(params) {
    return `Funktionen f er givet ved f(x) = ${lineLabel(params.a, params.b)}. Beregn f(${params.targetX}), og placér derefter punktet (${params.targetX}, f(${params.targetX})) på grafen.`;
  },

  buildAnswerKey(params): PointAnswerKey {
    return { kind: "point", x: params.targetX, y: params.targetY, tolerance: 0.5 };
  },

  buildExplanationDa(params) {
    // Confirmed readability defect: with a and targetX both negative (a
    // real, reachable case) this used to concatenate bare numbers with no
    // separator or parentheses — "f(-4) = -3·-4-4 = 8" — three sign
    // characters in a row. Parenthesizing the substituted value and using
    // an explicit "+"/"−" separator for b (never just its own bare sign)
    // matches the convention already used elsewhere in this codebase for
    // displaying a substitution.
    const aDisplay = params.a < 0 ? `(${params.a})` : `${params.a}`;
    const xDisplay = params.targetX < 0 ? `(${params.targetX})` : `${params.targetX}`;
    const bSuffix = params.b === 0 ? "" : params.b > 0 ? ` + ${params.b}` : ` − ${Math.abs(params.b)}`;
    return `f(${params.targetX}) = ${aDisplay}·${xDisplay}${bSuffix} = ${params.targetY}. Punktet (${params.targetX}, ${params.targetY}) ligger derfor på grafen for f.`;
  },

  buildHintsDa(params) {
    return [
      `Indsæt x = ${params.targetX} i forskriften f(x) = ${lineLabel(params.a, params.b)} for at finde f(${params.targetX}).`,
      "Når du har beregnet f(x), er det den y-koordinat, punktet skal have — x-koordinaten er den værdi, du indsatte.",
    ];
  },

  // The classic mistake: placing the point at (f(x), x) instead of
  // (x, f(x)) — i.e. swapping which number is the input and which is
  // the computed output.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.targetX === params.targetY) return undefined;
    const match = String(studentValue)
      .trim()
      .match(/^(-?\d+(?:[.,]\d+)?)\s*,\s*(-?\d+(?:[.,]\d+)?)$/);
    if (!match) return undefined;
    const x = parseFloat(match[1].replace(",", "."));
    const y = parseFloat(match[2].replace(",", "."));
    if (Math.round(x) === params.targetY && Math.round(y) === params.targetX) {
      return `Det ligner, du har placeret punktet som (f(x), x) i stedet for (x, f(x)) — x-koordinaten skal være den værdi, du indsatte (${params.targetX}), og y-koordinaten skal være den beregnede funktionsværdi (${params.targetY}).`;
    }
    return undefined;
  },
};

export { lineLabel };
