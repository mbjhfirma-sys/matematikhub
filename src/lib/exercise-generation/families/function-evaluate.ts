import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * Two HF-MAT-C-09 families sharing the "evaluate f at a given input"
 * skill, each matching its own lesson's real scope: §09-03 introduces
 * the notation itself (linear only, careful about f(x) vs. f·x); §09-05
 * is the computation-focused follow-up (adds the quadratic case AND a
 * practical, named-variable scenario, matching the manuscript's own
 * cykeludlejning example).
 */

/** "x"/"−x" for |a|=1, never the literal "1x"/"−1x" a bare `${a}x` would
 * produce — confirmed reachable in function-notation.evaluate.v1 (a is
 * drawn from -4..4 excluding 0, so ±1 is a real case: an example
 * generated during review showed "f(x) = -1x − 5"). */
function lineLabel(a: number, b: number): string {
  const magnitude = Math.abs(a);
  const digits = magnitude === 1 ? "" : `${magnitude}`;
  const term = `${a < 0 ? "−" : ""}${digits}x`;
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// function-notation.evaluate.v1 — HF-MAT-C-09-03
// ---------------------------------------------------------------------------

export type FunctionNotationEvaluateParams = { a: number; b: number; inputX: number };

function buildNotationCandidate(rng: Rng): FunctionNotationEvaluateParams {
  let a = randInt(rng, -4, 4);
  if (a === 0) a = 2;
  const b = randInt(rng, -5, 5);
  const inputX = randInt(rng, -5, 5);
  return { a, b, inputX };
}

function validateNotationParams(params: FunctionNotationEvaluateParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (!Number.isInteger(params.inputX)) issues.push("inputX must be an integer");
  return issues;
}

export const functionNotationEvaluateFamily: ExerciseFamilyDefinition<FunctionNotationEvaluateParams, DecimalField> = {
  familyId: "function-notation.evaluate.v1",
  generatorVersion: "function-notation-evaluate-v1",
  supportedLessonCodes: ["HF-MAT-C-09-03"],
  requiredConcepts: ["f-af-x-notation", "forskrift-vs-funktionsvaerdi"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionNotationEvaluateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildNotationCandidate(rng);
      if (validateNotationParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-notation.evaluate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateNotationParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.a}*${params.inputX}+${params.b}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `Funktionen f er givet ved f(x) = ${lineLabel(params.a, params.b)}. Bestem f(${params.inputX}).`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.a * params.inputX + params.b, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = params.a * params.inputX + params.b;
    // Confirmed readability defect: with a and inputX both negative (a
    // real, reachable case) this used to read "f(-3) = -4·-3-1 = 11" —
    // three minus-like characters in a row, no parentheses. Parenthesizing
    // the substituted input matches the convention already used elsewhere
    // for displaying a substitution (e.g. function-graph.construct.v1).
    const aDisplay = params.a < 0 ? `(${params.a})` : `${params.a}`;
    const xDisplay = params.inputX < 0 ? `(${params.inputX})` : `${params.inputX}`;
    const bSuffix = params.b === 0 ? "" : params.b > 0 ? ` + ${params.b}` : ` − ${Math.abs(params.b)}`;
    return `f(${params.inputX}) = ${aDisplay}·${xDisplay}${bSuffix} = ${value}. Bemærk at f(${params.inputX}) betyder funktionsværdien af f ved input ${params.inputX} — ikke f ganget med ${params.inputX}.`;
  },

  buildHintsDa(params) {
    return [`Erstat x med ${params.inputX} overalt i forskriften f(x) = ${lineLabel(params.a, params.b)}, og regn ud.`];
  },

  // The lesson's own explicitly-named misconception: reading f(x) as
  // "f times x" and computing a*b*inputX-style confusion is hard to
  // pin to one clean formula, but the SPECIFIC, common slip the
  // manuscript warns about is forgetting the constant term entirely
  // (computing only a*inputX) — only checked when b != 0.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.b === 0) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const forgotConstant = params.a * params.inputX;
    if (Math.abs(num - forgotConstant) < 1e-9) {
      return `Det ligner, du har glemt at lægge ${params.b} til (eller trække ${Math.abs(params.b)} fra) — forskriften har to led, og begge skal bruges: f(${params.inputX}) = ${params.a}·${params.inputX}${params.b >= 0 ? "+" : ""}${params.b}.`;
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// function-values.evaluate.v1 — HF-MAT-C-09-05
// ---------------------------------------------------------------------------

type EvaluateShape = "linear" | "quadratic" | "scenario";

export type FunctionValuesEvaluateParams =
  | { shape: "linear"; a: number; b: number; inputX: number }
  | { shape: "quadratic"; a: number; c: number; inputX: number }
  | { shape: "scenario"; startFee: number; perHour: number; inputX: number };

function buildValuesCandidate(rng: Rng): FunctionValuesEvaluateParams {
  const shape = pick(rng, ["linear", "quadratic", "scenario"] as const satisfies readonly EvaluateShape[]);
  if (shape === "linear") {
    let a = randInt(rng, -4, 4);
    if (a === 0) a = 2;
    const b = randInt(rng, -5, 5);
    const inputX = randInt(rng, -5, 5);
    return { shape, a, b, inputX };
  }
  if (shape === "quadratic") {
    const a = pick(rng, [-2, -1, 1, 2] as const);
    const c = randInt(rng, -6, 6);
    const inputX = randInt(rng, -4, 4);
    return { shape, a, c, inputX };
  }
  const startFee = randInt(rng, 2, 8) * 10;
  const perHour = randInt(rng, 1, 4) * 10;
  const inputX = randInt(rng, 0, 6);
  return { shape, startFee, perHour, inputX };
}

function computeValuesResult(params: FunctionValuesEvaluateParams): number {
  if (params.shape === "linear") return params.a * params.inputX + params.b;
  if (params.shape === "quadratic") return params.a * params.inputX * params.inputX + params.c;
  return params.perHour * params.inputX + params.startFee;
}

function validateValuesParams(params: FunctionValuesEvaluateParams): string[] {
  const issues: string[] = [];
  if (params.shape === "linear" && params.a === 0) issues.push("a must be nonzero");
  if (params.shape === "quadratic" && params.a === 0) issues.push("a must be nonzero");
  if (!Number.isInteger(params.inputX)) issues.push("inputX must be an integer");
  if (Math.abs(computeValuesResult(params)) > 200) issues.push("result kept to a reasonable size");
  return issues;
}

export const functionValuesEvaluateFamily: ExerciseFamilyDefinition<FunctionValuesEvaluateParams, DecimalField> = {
  familyId: "function-values.evaluate.v1",
  generatorVersion: "function-values-evaluate-v1",
  supportedLessonCodes: ["HF-MAT-C-09-05", "HF-MAT-C-09-10"],
  requiredConcepts: ["beregning-af-funktionsvaerdi", "negativt-input-i-parentes"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionValuesEvaluateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildValuesCandidate(rng);
      if (validateValuesParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-values.evaluate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateValuesParams,

  referenceCheck(params, answerKey) {
    const expr =
      params.shape === "linear"
        ? `${params.a}*${params.inputX}+${params.b}`
        : params.shape === "quadratic"
          ? `${params.a}*(${params.inputX})^{2}+${params.c}`
          : `${params.perHour}*${params.inputX}+${params.startFee}`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    if (params.shape === "linear") return `Funktionen f er givet ved f(x) = ${lineLabel(params.a, params.b)}. Bestem f(${params.inputX}).`;
    if (params.shape === "quadratic") {
      const coeff = params.a === 1 ? "x²" : params.a === -1 ? "-x²" : `${params.a}x²`;
      return `Funktionen g er givet ved g(x) = ${coeff}${params.c >= 0 ? "+" : ""}${params.c}. Bestem g(${params.inputX}).`;
    }
    return `En cykeludlejning har en startpris på ${params.startFee} kr. og koster ${params.perHour} kr. pr. time. Prisen er givet ved p(t) = ${params.perHour}t+${params.startFee}, hvor t er antal timer. Hvad koster ${params.inputX} ${params.inputX === 1 ? "time" : "timer"}?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeValuesResult(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = computeValuesResult(params);
    if (params.shape === "linear") return `f(${params.inputX}) = ${params.a}·(${params.inputX})${params.b >= 0 ? "+" : ""}${params.b} = ${value}.`;
    if (params.shape === "quadratic") return `g(${params.inputX}) = ${params.a}·(${params.inputX})²${params.c >= 0 ? "+" : ""}${params.c} = ${value}. Husk parentesen om et negativt input, så kvadratet regnes rigtigt.`;
    return `p(${params.inputX}) = ${params.perHour}·${params.inputX}+${params.startFee} = ${value} kr.`;
  },

  buildHintsDa(params) {
    if (params.shape === "quadratic") return [`Sæt ${params.inputX} i parentes, før du opløfter i anden: g(${params.inputX}) = (${params.inputX})²${params.c >= 0 ? "+" : ""}${params.c}.`];
    return ["Erstat variablen med den givne værdi overalt i forskriften, og regn i den rigtige rækkefølge."];
  },

  // The quadratic shape's own named mistake: forgetting the parenthesis
  // around a negative input, so -x² is computed instead of (-x)² — only
  // possible (and only a genuine ambiguity) when inputX is negative.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.shape !== "quadratic" || params.inputX >= 0) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const forgotParens = -params.a * params.inputX * params.inputX + params.c;
    const correct = computeValuesResult(params);
    if (forgotParens === correct) return undefined;
    if (Math.abs(num - forgotParens) < 1e-9) {
      return `Det ligner, du har beregnet -x² i stedet for (-x)² — når x er negativ, skal hele tallet sættes i parentes, før det opløftes i anden: (${params.inputX})² = ${params.inputX * params.inputX}, ikke ${-(params.inputX * params.inputX)}.`;
    }
    return undefined;
  },
};
