import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * regression.interpolate-or-extrapolate.v1 — HF-MAT-C-13-11
 * ("Interpolation og ekstrapolation"). A `CategoricalField`
 * classification — the genuinely new ability this lesson introduces;
 * evaluating the model itself at x_0 is already tested elsewhere
 * (`regression.deviation.v1`'s own "model-value" template), so this
 * family's primary ask is the classification, not a restatement of
 * that evaluation skill. `x_0` can land either inside the observed
 * range (interpolation), above it (forward ekstrapolation), or below
 * it (backward ekstrapolation — the manuscript's own explicit point
 * that ekstrapolation "behøver... ikke kun være... frem i tiden").
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type InterpolateExtrapolateParams = { a: number; b: number; xMin: number; xMax: number; x0: number };

function buildCandidate(rng: Rng): InterpolateExtrapolateParams {
  const a = randInt(rng, 3, 15);
  const b = randInt(rng, 10, 100);
  const xMin = randInt(rng, 0, 2);
  const xMax = xMin + randInt(rng, 3, 6);
  const choice = randInt(rng, 0, 2); // 0=inside, 1=above, 2=below
  let x0: number;
  if (choice === 0) x0 = randInt(rng, xMin, xMax);
  else if (choice === 1) x0 = xMax + randInt(rng, 1, 6);
  else x0 = xMin - randInt(rng, 1, 4);
  return { a, b, xMin, xMax, x0 };
}

function validateParams(params: InterpolateExtrapolateParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.a) || params.a <= 0) issues.push("a must be a positive integer");
  if (!Number.isInteger(params.b) || params.b <= 0) issues.push("b must be a positive integer");
  if (!Number.isInteger(params.xMin) || params.xMin < 0) issues.push("xMin must be a non-negative integer");
  if (!Number.isInteger(params.xMax) || params.xMax <= params.xMin) issues.push("xMax must be an integer greater than xMin");
  if (!Number.isInteger(params.x0)) issues.push("x0 must be an integer");
  return issues;
}

function classify(params: InterpolateExtrapolateParams): "interpolation" | "ekstrapolation" {
  return params.x0 >= params.xMin && params.x0 <= params.xMax ? "interpolation" : "ekstrapolation";
}

export const regressionInterpolateExtrapolateFamily: ExerciseFamilyDefinition<InterpolateExtrapolateParams, CategoricalField> = {
  familyId: "regression.interpolate-or-extrapolate.v1",
  generatorVersion: "regression-interpolate-extrapolate-v1",
  supportedLessonCodes: ["HF-MAT-C-13-11"],
  requiredConcepts: ["interpolation-indenfor-dataomraade", "ekstrapolation-udenfor-dataomraade"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning", "independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterpolateExtrapolateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.interpolate-or-extrapolate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = params.x0 < params.xMin || params.x0 > params.xMax ? "ekstrapolation" : "interpolation";
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) return { ok: false, detail: `independently classifies x0=${params.x0} against [${params.xMin},${params.xMax}] as "${recomputed}", but the answer key claims "${claimed}"` };
    return { ok: true };
  },

  buildPromptDa(params) {
    return (
      `En model f(x) = ${params.a}x + ${params.b} er opstillet ud fra observationer for x fra ${params.xMin} til ${params.xMax}. ` +
      `Er en beregning af f(${params.x0}) interpolation eller ekstrapolation?`
    );
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [classify(params)], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const cls = classify(params);
    if (cls === "interpolation") return `Dataområdet er [${params.xMin}, ${params.xMax}]. x=${params.x0} ligger INDEN I dette interval, så det er interpolation.`;
    const direction = params.x0 > params.xMax ? "efter den sidste observation" : "før den første observation";
    return `Dataområdet er [${params.xMin}, ${params.xMax}]. x=${params.x0} ligger UDEN FOR dette interval (${direction}), så det er ekstrapolation.`;
  },

  buildHintsDa(params) {
    return [`Sammenlign x=${params.x0} med dataområdet [${params.xMin}, ${params.xMax}]. Ligger x-værdien inden i intervallet, er det interpolation — uden for, er det ekstrapolation, uanset om det er før eller efter.`];
  },

  // A plausible specific slip: assuming ekstrapolation only ever means
  // "forward in time", so a BACKWARD x0 (below xMin) gets misclassified
  // as interpolation — only reported when x0 genuinely lies below xMin.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (typeof studentValue !== "string" || params.x0 >= params.xMin) return undefined;
    if (studentValue.trim().toLowerCase() === "interpolation") {
      return `x=${params.x0} ligger FØR dataområdets start (${params.xMin}), altså stadig uden for det observerede interval — det er ekstrapolation, selvom det går BAGUD i tid og ikke fremad.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 5, b: 40, xMin: 0, xMax: 4, x0: 1 }, // manuscript's own pakkede-varer example: interpolation
      { a: 5, b: 40, xMin: 0, xMax: 4, x0: 6 }, // same model: ekstrapolation (forward)
    ];
  },
};
