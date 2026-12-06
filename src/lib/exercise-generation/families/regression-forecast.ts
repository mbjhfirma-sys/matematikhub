import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * regression.forecast.v1 — HF-MAT-C-13-12 ("Prognoser og
 * fremskrivninger"). Mathematically identical to `exponential-function.
 * evaluate.v1` (forward) and `logarithm.solve-exponential-equation.v1`'s
 * own "with-b" template (inverse) — but NOT reused by extension, because
 * both of those families' own prompt text is hardwired to a money
 * framing (`formatKr`), while this lesson's own manuscript uses a
 * unit-free "medlemmer" (members) framing throughout; the same "same
 * proven computation, different vocabulary — new family" reasoning
 * `exponential-function.evaluate.v1`'s OWN doc comment already used to
 * justify not reusing the chapter-8 interest families. `\log`/`^{...}`
 * used correctly from the first draft (chapter 11's own hard-won
 * lesson), not rediscovered.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type RegressionForecastParams = { template: "evaluate" | "solve-for-target"; b: number; percentSigned: number; x: number; targetC: number };

function buildCandidate(rng: Rng): RegressionForecastParams {
  const b = randInt(rng, 2, 20) * 50;
  let percentSigned = randInt(rng, -30, 30);
  if (percentSigned === 0) percentSigned = 5;
  const a = 1 + percentSigned / 100;
  const template = rng() < 0.5 ? "evaluate" : "solve-for-target";
  if (template === "evaluate") {
    const x = randInt(rng, 1, 10);
    return { template, b, percentSigned, x, targetC: 0 };
  }
  const xHidden = randInt(rng, 2, 12);
  const targetC = Math.round(b * Math.pow(a, xHidden));
  return { template, b, percentSigned, x: 0, targetC };
}

function validateParams(params: RegressionForecastParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.b) || params.b <= 0) issues.push("b must be a positive integer");
  if (!Number.isInteger(params.percentSigned) || params.percentSigned === 0 || params.percentSigned <= -100) issues.push("percentSigned must be a non-zero integer greater than -100");
  if (params.template === "evaluate") {
    if (!Number.isInteger(params.x) || params.x <= 0) issues.push("x must be a positive integer for evaluate");
  } else {
    if (!Number.isInteger(params.targetC) || params.targetC <= 0 || params.targetC === params.b) issues.push("targetC must be a positive integer, genuinely different from b");
  }
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export const regressionForecastFamily: ExerciseFamilyDefinition<RegressionForecastParams, DecimalField> = {
  familyId: "regression.forecast.v1",
  generatorVersion: "regression-forecast-v1",
  supportedLessonCodes: ["HF-MAT-C-13-12"],
  requiredConcepts: ["prognose-indsaet-x", "prognose-loes-for-x"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): RegressionForecastParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.forecast.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const a = 1 + params.percentSigned / 100;
    if (params.template === "evaluate") {
      // Tolerance 0.5, not 0.01 — answerKey.expected is ROUNDED to the
      // nearest whole member (decimalPlaces:0), so the unrounded
      // expression value can legitimately differ from it by up to 0.5.
      return verifyNumericExpressionValue(`${params.b}*${a}^{${params.x}}`, answerKey.expected, 0.5);
    }
    return verifyNumericExpressionValue(`\\log(${params.targetC}/${params.b})/\\log(${a})`, answerKey.expected, 0.01);
  },

  buildPromptDa(params) {
    const changeWord = params.percentSigned > 0 ? "vokser" : "falder";
    const intro = `En forening har ${params.b} medlemmer og ${changeWord} ${Math.abs(params.percentSigned)} %/år, uden andre ændringer.`;
    if (params.template === "evaluate") return `${intro} Hvor mange medlemmer forudsiger modellen efter ${params.x} år? Angiv svaret som et helt antal medlemmer.`;
    return `${intro} Hvornår forudsiger modellen, at antallet når ${params.targetC} medlemmer? Angiv svaret (antal år) med 2 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    const a = 1 + params.percentSigned / 100;
    if (params.template === "evaluate") return { kind: "decimal", expected: Math.round(params.b * Math.pow(a, params.x)), decimalPlaces: 0, absoluteTolerance: 0.5 };
    return { kind: "decimal", expected: roundTo2(Math.log(params.targetC / params.b) / Math.log(a)), decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const a = 1 + params.percentSigned / 100;
    const aDisplay = a.toFixed(2).replace(".", ",");
    if (params.template === "evaluate") {
      const value = Math.round(params.b * Math.pow(a, params.x));
      return `Modellen er f(x) = ${params.b}·${aDisplay}^x. f(${params.x}) = ${params.b}·${aDisplay}^${params.x} ≈ ${value} medlemmer.`;
    }
    const ratio = (params.targetC / params.b).toFixed(4).replace(".", ",");
    const result = roundTo2(Math.log(params.targetC / params.b) / Math.log(a));
    return (
      `Modellen er f(x) = ${params.b}·${aDisplay}^x. Sæt f(x) = ${params.targetC}: ${aDisplay}^x = ${params.targetC}/${params.b} = ${ratio}. ` +
      `Tag log på begge sider og brug potensreglen: x = log(${ratio})/log(${aDisplay}) ≈ ${result.toFixed(2).replace(".", ",")} år.`
    );
  },

  buildHintsDa(params) {
    if (params.template === "evaluate") return [`Indsæt x = ${params.x} i modellen f(x) = ${params.b}·a^x, hvor a er fremskrivningsfaktoren.`];
    return ["Isolér potensen ved at dividere begge sider med begyndelsesværdien, og brug derefter logaritmer til at finde x — som i HF-MAT-C-12-05."];
  },

  boundaryParams() {
    return [
      { template: "evaluate", b: 200, percentSigned: 5, x: 5, targetC: 0 }, // manuscript's own forening example: ≈255 medlemmer
      { template: "solve-for-target", b: 200, percentSigned: 5, x: 0, targetC: 300 }, // same model: ≈8,31 år
    ];
  },
};
