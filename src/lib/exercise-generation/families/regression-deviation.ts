import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * regression.deviation.v1 — HF-MAT-C-13-07 ("Observeret værdi og
 * modelværdi"), HF-MAT-C-13-08 ("Absolut afvigelse") and HF-MAT-C-13-09
 * ("Relativ afvigelse") together. All three share the EXACT same
 * scenario shape (a linear model f(x)=ax+b, a specific x_0, and one
 * observed value y_obs) and differ only in which DERIVED quantity is
 * asked for — y_model=f(x_0) itself, the absolute deviation
 * Δy=y_obs−y_model, or the relative deviation r=y_obs/y_model−1 — the
 * same one-family-several-facets grouping this session's other
 * multi-lesson families already use (e.g. `exponential-function.
 * doubling-constant.v1`'s own three facets); which template a given
 * instance uses is chosen independently of which of the three lesson
 * codes is actually being served, matching that same established
 * precedent.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type RegressionDeviationParams = { a: number; b: number; x0: number; yObs: number; template: "model-value" | "absolute" | "relative" };

function yModelOf(params: RegressionDeviationParams): number {
  return params.a * params.x0 + params.b;
}

function buildCandidate(rng: Rng): RegressionDeviationParams {
  const a = randInt(rng, 5, 20);
  const b = randInt(rng, 50, 150);
  const x0 = randInt(rng, 1, 6);
  const yModel = a * x0 + b;
  let delta = randInt(rng, -20, 20);
  if (delta === 0) delta = 7;
  const yObs = yModel + delta;
  const template = pick(rng, ["model-value", "absolute", "relative"] as const);
  return { a, b, x0, yObs, template };
}

function validateParams(params: RegressionDeviationParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.a) || params.a <= 0) issues.push("a must be a positive integer");
  if (!Number.isInteger(params.b) || params.b <= 0) issues.push("b must be a positive integer");
  if (!Number.isInteger(params.x0) || params.x0 <= 0) issues.push("x0 must be a positive integer");
  if (!Number.isInteger(params.yObs) || params.yObs <= 0) issues.push("yObs must be a positive integer");
  if (params.yObs === yModelOf(params)) issues.push("yObs must genuinely differ from yModel — a zero deviation is a trivial, non-informative instance");
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export const regressionDeviationFamily: ExerciseFamilyDefinition<RegressionDeviationParams, DecimalField> = {
  familyId: "regression.deviation.v1",
  generatorVersion: "regression-deviation-v1",
  supportedLessonCodes: ["HF-MAT-C-13-07", "HF-MAT-C-13-08", "HF-MAT-C-13-09"],
  requiredConcepts: ["y-model-lig-f-x0", "absolut-afvigelse-delta-y", "relativ-afvigelse-r"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): RegressionDeviationParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.deviation.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.template === "model-value") {
      return verifyNumericExpressionValue(`${params.a}*${params.x0}+${params.b}`, answerKey.expected, 1e-9);
    }
    const yModel = yModelOf(params);
    if (params.template === "absolute") {
      return verifyNumericExpressionValue(`${params.yObs}-(${params.a}*${params.x0}+${params.b})`, answerKey.expected, 1e-9);
    }
    return verifyNumericExpressionValue(`(${params.yObs}/(${params.a}*${params.x0}+${params.b})-1)*100`, answerKey.expected, Math.max(0.01, Math.abs(yModel) * 1e-6));
  },

  buildPromptDa(params) {
    const intro = `En lineær model er f(x) = ${params.a}x + ${params.b}. Ved x₀ = ${params.x0} er den observerede værdi y_obs = ${params.yObs}.`;
    if (params.template === "model-value") return `${intro} Bestem modelværdien y_model = f(x₀).`;
    if (params.template === "absolute") return `${intro} Bestem den absolutte afvigelse Δy = y_obs − y_model.`;
    return `${intro} Bestem den relative afvigelse r = y_obs/y_model − 1, angivet i procent. Angiv svaret med 2 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    const yModel = yModelOf(params);
    if (params.template === "model-value") return { kind: "decimal", expected: yModel, decimalPlaces: 0, absoluteTolerance: 0 };
    if (params.template === "absolute") return { kind: "decimal", expected: params.yObs - yModel, decimalPlaces: 0, absoluteTolerance: 0 };
    return { kind: "decimal", expected: roundTo2((params.yObs / yModel - 1) * 100), decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const yModel = yModelOf(params);
    if (params.template === "model-value") return `y_model = f(${params.x0}) = ${params.a}·${params.x0} + ${params.b} = ${yModel}.`;
    if (params.template === "absolute") {
      const dy = params.yObs - yModel;
      return `Først y_model = f(${params.x0}) = ${params.a}·${params.x0} + ${params.b} = ${yModel}. Δy = y_obs − y_model = ${params.yObs} − ${yModel} = ${dy >= 0 ? "+" : ""}${dy}.`;
    }
    const r = roundTo2((params.yObs / yModel - 1) * 100);
    return `Først y_model = f(${params.x0}) = ${params.a}·${params.x0} + ${params.b} = ${yModel}. r = y_obs/y_model − 1 = ${params.yObs}/${yModel} − 1 ≈ ${(r / 100).toFixed(4).replace(".", ",")} = ${r.toFixed(2).replace(".", ",")} %.`;
  },

  buildHintsDa(params) {
    if (params.template === "model-value") return [`Indsæt x₀ = ${params.x0} i forskriften f(x) = ${params.a}x + ${params.b}.`];
    if (params.template === "absolute") return ["Find først y_model = f(x₀), og træk den derefter fra y_obs: Δy = y_obs − y_model."];
    return ["Find først y_model = f(x₀). Dividér y_obs med y_model, træk 1 fra, og gang med 100 for at få procent."];
  },

  // "absolute"/"relative": a plausible specific slip is reversing the
  // subtraction/division order (model − obs, or model/obs), giving the
  // opposite sign — only reported when that's actually a different value.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template === "model-value") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const yModel = yModelOf(params);
    if (params.template === "absolute") {
      const correct = params.yObs - yModel;
      const reversed = yModel - params.yObs;
      if (reversed === correct) return undefined;
      if (num === reversed) {
        return `Det ligner, du har beregnet y_model − y_obs i stedet for y_obs − y_model. Formelsamlingens egen definition er Δy = y_obs − y_model (observeret MINUS model), ikke omvendt.`;
      }
      return undefined;
    }
    const correct = roundTo2((params.yObs / yModel - 1) * 100);
    const reversed = roundTo2((yModel / params.yObs - 1) * 100);
    if (reversed === correct) return undefined;
    if (Math.abs(num - reversed) < 0.01) {
      return `Det ligner, du har divideret ${yModel}/${params.yObs} (modelværdien med observationen) i stedet for ${params.yObs}/${yModel}. Man dividerer altid observationen med MODELVÆRDIEN, aldrig omvendt.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 10, b: 100, x0: 1, yObs: 113, template: "model-value" }, // manuscript's own training-center example
      { a: 10, b: 80, x0: 2, yObs: 106, template: "absolute" }, // manuscript's own butikskunder example: Δy=+6
      { a: 1, b: 199, x0: 1, yObs: 230, template: "relative" }, // manuscript's own arrangement example (y_model=200): r=+15%
    ];
  },
};
