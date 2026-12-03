import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue, verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * Two HF-MAT-C-09 families sharing `SingleFunctionGraphBoard` (the
 * formula-hidden line) — §09-08 reads f(x) off the graph for a GIVEN x;
 * §09-09 is the inverse (given f(x)=k, find x), matching the manuscript's
 * own explicit framing of these as opposite directions along the same
 * graph. Both generate integer coefficients and an integer target so the
 * graph can be read EXACTLY off the grid, never the "≈" approximation
 * case the manuscript describes for an off-grid reading — that case
 * needs an actual visual-estimation UI this pass doesn't build.
 */

const MAX_GENERATION_ATTEMPTS = 20;

/** "x"/"−x" for |a|=1, never the literal "1x"/"−1x" a bare `${a}x` would
 * produce — confirmed reachable (a is drawn from -3..3 excluding 0, so
 * ±1 is a real case), and the convention every other coefficient
 * display in this codebase already follows. */
function coeffTerm(a: number): string {
  const magnitude = Math.abs(a);
  const digits = magnitude === 1 ? "" : `${magnitude}`;
  return `${a < 0 ? "−" : ""}${digits}x`;
}

function lineLabel(a: number, b: number): string {
  const term = coeffTerm(a);
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

// ---------------------------------------------------------------------------
// function-graph.read-value.v1 — HF-MAT-C-09-08
// ---------------------------------------------------------------------------

export type FunctionGraphReadParams = { a: number; b: number; inputX: number };

function buildReadCandidate(rng: Rng): FunctionGraphReadParams {
  let a = randInt(rng, -3, 3);
  if (a === 0) a = 2;
  const b = randInt(rng, -4, 4);
  const inputX = randInt(rng, -4, 4);
  return { a, b, inputX };
}

function validateReadParams(params: FunctionGraphReadParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  const value = params.a * params.inputX + params.b;
  if (Math.abs(value) > 8) issues.push("f(inputX) kept within the board's own small viewBounds, so it's readable off the grid");
  return issues;
}

export const functionGraphReadValueFamily: ExerciseFamilyDefinition<FunctionGraphReadParams, DecimalField> = {
  familyId: "function-graph.read-value.v1",
  generatorVersion: "function-graph-read-value-v1",
  supportedLessonCodes: ["HF-MAT-C-09-08"],
  requiredConcepts: ["aflaesning-af-funktionsvaerdi-paa-graf"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionGraphReadParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildReadCandidate(rng);
      if (validateReadParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-graph.read-value.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateReadParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.a}*${params.inputX}+${params.b}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `På figuren ser du grafen for funktionen f. Aflæs f(${params.inputX}) på grafen.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.a * params.inputX + params.b, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = params.a * params.inputX + params.b;
    return `Fra x = ${params.inputX} går du lodret til grafen og derefter vandret til y-aksen. Du rammer y = ${value}, så f(${params.inputX}) = ${value}.`;
  },

  buildHintsDa(params) {
    return [`Find ${params.inputX} på x-aksen, gå lodret op eller ned til grafen, og aflæs derefter y-værdien på y-aksen.`];
  },
};

// ---------------------------------------------------------------------------
// function-graph.find-input.v1 — HF-MAT-C-09-09
// ---------------------------------------------------------------------------

export type FunctionGraphFindInputParams = { a: number; b: number; targetY: number; solutionX: number };

function buildFindInputCandidate(rng: Rng): FunctionGraphFindInputParams {
  let a = randInt(rng, -3, 3);
  if (a === 0) a = 2;
  const b = randInt(rng, -4, 4);
  const solutionX = randInt(rng, -4, 4);
  const targetY = a * solutionX + b;
  return { a, b, targetY, solutionX };
}

function validateFindInputParams(params: FunctionGraphFindInputParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.targetY !== params.a * params.solutionX + params.b) issues.push("targetY must equal a*solutionX+b exactly");
  if (Math.abs(params.targetY) > 8) issues.push("targetY kept within the board's own small viewBounds");
  return issues;
}

export const functionGraphFindInputFamily: ExerciseFamilyDefinition<FunctionGraphFindInputParams, DecimalField> = {
  familyId: "function-graph.find-input.v1",
  generatorVersion: "function-graph-find-input-v1",
  supportedLessonCodes: ["HF-MAT-C-09-09"],
  requiredConcepts: ["loes-f-x-lig-k", "modsat-retning-af-aflaesning"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionGraphFindInputParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildFindInputCandidate(rng);
      if (validateFindInputParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-graph.find-input.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateFindInputParams,

  referenceCheck(params, answerKey) {
    return verifyEquationBySubstitution(`${params.a}*x+(${params.b})=${params.targetY}`, "x", answerKey.expected);
  },

  buildPromptDa(params) {
    return `På figuren ser du grafen for funktionen f. Løs ligningen f(x) = ${params.targetY} ved hjælp af grafen eller algebraisk.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.solutionX, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    return `Grafisk: find ${params.targetY} på y-aksen, gå vandret til grafen, og derfra lodret ned til x-aksen — du rammer x = ${params.solutionX}. Algebraisk: ${lineLabel(params.a, params.b)} = ${params.targetY} giver ${coeffTerm(params.a)} = ${params.targetY - params.b}, så x = ${params.solutionX}.`;
  },

  buildHintsDa(params) {
    return [
      `Start på y-aksen ved ${params.targetY}, gå vandret til grafen, og derfra lodret ned til x-aksen.`,
      `Algebraisk: løs ${lineLabel(params.a, params.b)} = ${params.targetY} for x.`,
    ];
  },

  // The lesson's own explicit contrast: confusing "bestemme f(x)" (go
  // from x to y) with "løse f(x)=k" (go from y to x) — a student doing
  // the WRONG direction would compute f(targetY) instead of solving for
  // x. Only a real misconception when that's actually a different value.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const wrongDirection = params.a * params.targetY + params.b;
    if (wrongDirection === params.solutionX) return undefined;
    if (Math.abs(num - wrongDirection) < 1e-9) {
      return `Det ligner, du har beregnet f(${params.targetY}) i stedet for at LØSE f(x) = ${params.targetY}. Her kender du allerede output (${params.targetY}) og skal finde det input, der giver det — gå den modsatte vej.`;
    }
    return undefined;
  },
};
