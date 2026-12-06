import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * logarithm.model-evaluate-and-solve.v1 — HF-MAT-C-12-06 ("Logaritmer i
 * praktiske modeller"). The manuscript's own model, f(x)=98-20·log(x) (a
 * decibel-vs-distance model explicitly drawn from a real "vejledende
 * eksamensopgave"), is kept FIXED — instances vary the evaluation point
 * or target decibel value, never the model's own constants, since this
 * lesson's own point is reading/using a GIVEN model, not constructing
 * one. Genuinely distinct shape from every other family in this
 * chapter: evaluating AND inverse-solving a formula where x sits inside
 * a logarithm.
 */

const MAX_GENERATION_ATTEMPTS = 20;
const P = 98;
const Q = 20;

export type LogarithmModelParams = { mode: "evaluate"; x: number } | { mode: "solve"; targetF: number };

function buildCandidate(rng: Rng): LogarithmModelParams {
  if (rng() < 0.5) return { mode: "evaluate", x: randInt(rng, 1, 100) };
  // Kept to 60-95 dB (not the model's full mathematically valid range)
  // so the resulting x stays a plausible "standing somewhere between
  // very close and moderately far from a loud machine" distance
  // (roughly 1-80 m) rather than the hundreds of meters a low target
  // like 44 dB would mathematically (if unrealistically) imply.
  return { mode: "solve", targetF: randInt(rng, 60, 95) };
}

function validateParams(params: LogarithmModelParams): string[] {
  const issues: string[] = [];
  if (params.mode === "evaluate") {
    if (!Number.isInteger(params.x) || params.x <= 0) issues.push("x must be a positive integer");
  } else {
    if (!Number.isInteger(params.targetF)) issues.push("targetF must be an integer");
  }
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export const logarithmModelFamily: ExerciseFamilyDefinition<LogarithmModelParams, DecimalField> = {
  familyId: "logarithm.model-evaluate-and-solve.v1",
  generatorVersion: "logarithm-model-v1",
  supportedLessonCodes: ["HF-MAT-C-12-06"],
  requiredConcepts: ["indsaet-i-forelagt-logaritme-model", "loes-ligning-med-log-digitalt"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): LogarithmModelParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("logarithm.model-evaluate-and-solve.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // "evaluate" mode: independently evaluates the model expression
  // directly. "solve" mode: a round-trip check — plugs the SOLVED x back
  // into the model and confirms it reproduces the target decibel value,
  // a stronger, genuinely independent check than restating the same
  // closed-form inverse formula buildAnswerKey itself used.
  referenceCheck(params, answerKey) {
    if (params.mode === "evaluate") {
      return verifyNumericExpressionValue(`${P}-${Q}*\\log(${params.x})`, answerKey.expected, 0.01);
    }
    return verifyNumericExpressionValue(`${P}-${Q}*\\log(${answerKey.expected})`, params.targetF, 0.1);
  },

  buildPromptDa(params) {
    const intro = `En lydkilde følger modellen f(x) = ${P} − ${Q}·log(x), hvor x er afstanden til lydkilden i meter, og f(x) er lydniveauet i dB.`;
    if (params.mode === "evaluate") return `${intro} Beregn f(${params.x}).`;
    return `${intro} Hvor langt væk (x) skal man være, for at lydniveauet er ${params.targetF} dB? Angiv svaret med 2 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.mode === "evaluate") return { kind: "decimal", expected: roundTo2(P - Q * Math.log10(params.x)), decimalPlaces: 2, absoluteTolerance: 0 };
    return { kind: "decimal", expected: roundTo2(Math.pow(10, (P - params.targetF) / Q)), decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    if (params.mode === "evaluate") {
      const logX = Math.log10(params.x);
      const result = roundTo2(P - Q * logX);
      return `f(${params.x}) = ${P} − ${Q}·log(${params.x}) = ${P} − ${Q}·${logX.toFixed(5).replace(".", ",")} ≈ ${result.toFixed(2).replace(".", ",")} dB.`;
    }
    const logX = (P - params.targetF) / Q;
    const x = roundTo2(Math.pow(10, logX));
    return (
      `${P} − ${Q}·log(x) = ${params.targetF} ⟺ −${Q}·log(x) = ${params.targetF - P} ⟺ log(x) = ${logX.toString().replace(".", ",")}. ` +
      `Så x = 10^${logX.toString().replace(".", ",")} ≈ ${x.toFixed(2).replace(".", ",")} meter.`
    );
  },

  buildHintsDa(params) {
    if (params.mode === "evaluate") return ["Indsæt x direkte i forskriften, og beregn log(x) med et digitalt værktøj."];
    return ["Isolér log(x) ved at trække 98 fra på begge sider og dividere med −20. Brug derefter 10 opløftet i dette tal for at finde x."];
  },

  // A plausible specific slip in "solve" mode: dropping the negative
  // sign when isolating log(x), landing on the RECIPROCAL exponent
  // (targetF-98)/20 instead of the correct (98-targetF)/20.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.mode !== "solve") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const correct = roundTo2(Math.pow(10, (P - params.targetF) / Q));
    const signFlipped = roundTo2(Math.pow(10, (params.targetF - P) / Q));
    if (signFlipped === correct) return undefined;
    if (Math.abs(num - signFlipped) < 0.01) {
      return `Det ligner, du har mistet et fortegn, da du isolerede log(x). ${P} − ${Q}·log(x) = ${params.targetF} giver log(x) = (${P}−${params.targetF})/${Q}, ikke (${params.targetF}−${P})/${Q}.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { mode: "evaluate", x: 4 },
      { mode: "evaluate", x: 10 },
      { mode: "solve", targetF: 80 },
    ];
  },
};
