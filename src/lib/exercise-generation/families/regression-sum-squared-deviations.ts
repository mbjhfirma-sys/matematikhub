import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";
import { sumSquaredDeviations } from "@/lib/math/regression";

/**
 * regression.sum-squared-deviations.v1 — HF-MAT-C-13-03 ("Hvad er
 * regression?"). The gradable sub-skill this lesson actually introduces
 * — compute Σ(y_obs−f(x))² for a GIVEN candidate line — not performing
 * the regression itself (that is HF-MAT-C-13-04's own, separate
 * ability). `buildAnswerKey` uses the shared `sumSquaredDeviations`
 * utility (`src/lib/math/regression.ts`); `referenceCheck` independently
 * recomputes the SAME sum via a hand-expanded compute-engine expression
 * string, a genuinely different code path (parser-evaluated arithmetic,
 * not a JS loop).
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type SumSquaredDeviationsParams = { ys: [number, number, number]; a: number; b: number };

const XS: readonly [number, number, number] = [0, 1, 2];

function buildCandidate(rng: Rng): SumSquaredDeviationsParams {
  const y0 = randInt(rng, 5, 25);
  const ys: [number, number, number] = [y0, y0 + randInt(rng, -3, 8), y0 + randInt(rng, 2, 15)];
  const a = randInt(rng, 1, 8);
  const b = randInt(rng, 3, 25);
  return { ys, a, b };
}

function modelAt(params: SumSquaredDeviationsParams, x: number): number {
  return params.a * x + params.b;
}

function validateParams(params: SumSquaredDeviationsParams): string[] {
  const issues: string[] = [];
  if (params.ys.some((y) => !Number.isInteger(y) || y <= 0)) issues.push("every y-value must be a positive integer");
  if (!Number.isInteger(params.a) || params.a <= 0) issues.push("a must be a positive integer");
  if (!Number.isInteger(params.b) || params.b <= 0) issues.push("b must be a positive integer");
  const sum = sumSquaredDeviations(XS, params.ys, (x) => modelAt(params, x));
  if (sum > 2000) issues.push("sum of squared deviations kept to a readable size");
  return issues;
}

export const regressionSumSquaredDeviationsFamily: ExerciseFamilyDefinition<SumSquaredDeviationsParams, DecimalField> = {
  familyId: "regression.sum-squared-deviations.v1",
  generatorVersion: "regression-sum-squared-deviations-v1",
  supportedLessonCodes: ["HF-MAT-C-13-03"],
  requiredConcepts: ["regression-tilpasningskriterium", "sum-af-kvadrerede-afvigelser"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SumSquaredDeviationsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.sum-squared-deviations.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const [y0, y1, y2] = params.ys;
    const expr = `(${y0}-(${params.a}*${XS[0]}+${params.b}))^{2}+(${y1}-(${params.a}*${XS[1]}+${params.b}))^{2}+(${y2}-(${params.a}*${XS[2]}+${params.b}))^{2}`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    const [y0, y1, y2] = params.ys;
    return (
      `Et datasæt har punkterne (0, ${y0}), (1, ${y1}) og (2, ${y2}). En kandidatlinje er f(x) = ${params.a}x + ${params.b}. ` +
      `Beregn summen af de kvadrerede afvigelser mellem data og linjen, Σ(y_obs−f(x))².`
    );
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: sumSquaredDeviations(XS, params.ys, (x) => modelAt(params, x)), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const [y0, y1, y2] = params.ys;
    const deviations = XS.map((x, i) => params.ys[i] - modelAt(params, x));
    const sum = sumSquaredDeviations(XS, params.ys, (x) => modelAt(params, x));
    // Each deviation is parenthesized before squaring in the display —
    // "1²+(-5)²" not "1²+-5²" — the same double-sign notation bug
    // already fixed elsewhere this session (a bare "+" immediately
    // followed by a negative number's own "-" reads as a confusing
    // "+-"), applied proactively here.
    const squaredTerm = (d: number) => (d < 0 ? `(${d})²` : `${d}²`);
    return (
      `Modelværdierne er f(0)=${modelAt(params, 0)}, f(1)=${modelAt(params, 1)}, f(2)=${modelAt(params, 2)}. ` +
      `Afvigelserne er ${y0}−${modelAt(params, 0)}=${deviations[0]}, ${y1}−${modelAt(params, 1)}=${deviations[1]}, ${y2}−${modelAt(params, 2)}=${deviations[2]}. ` +
      `Summen af kvadraterne er ${squaredTerm(deviations[0])}+${squaredTerm(deviations[1])}+${squaredTerm(deviations[2])} = ${deviations.map((d) => d * d).join("+")} = ${sum}.`
    );
  },

  buildHintsDa() {
    return ["Find først afvigelsen (y_obs−f(x)) ved hvert punkt, kvadrér hver afvigelse (gang den med sig selv), og læg de tre kvadrater sammen."];
  },

  // A plausible specific slip: summing the RAW (signed) deviations
  // instead of their squares — only reported when that's actually a
  // different value.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const deviations = XS.map((x, i) => params.ys[i] - modelAt(params, x));
    const rawSum = deviations.reduce((s, d) => s + d, 0);
    const correct = sumSquaredDeviations(XS, params.ys, (x) => modelAt(params, x));
    if (rawSum === correct) return undefined;
    if (Math.abs(num - rawSum) < 1e-9) {
      return `Det ligner, du har lagt de RÅ (signerede) afvigelser sammen uden at kvadrere dem først. Hver afvigelse skal GANGES MED SIG SELV, før de lægges sammen — det er netop det, 'kvadreret' betyder.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { ys: [11, 13, 21], a: 5, b: 10 }, // the manuscript's own plant example: sum = 6
      { ys: [11, 13, 21], a: 5, b: 11 }, // the manuscript's own comparison line: sum = 9
    ];
  },
};
