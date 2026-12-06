import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { exponentialRegression } from "@/lib/math/regression";

/**
 * regression.exponential-fit.v1 — HF-MAT-C-13-05 ("Eksponentiel
 * regression"). `src/lib/math/regression.ts`'s own `exponentialRegression`
 * (log-linearization) was built and verified against this exact
 * lesson's own manuscript numbers (a≈1,20057, b≈100,13 for the
 * cell-count data) before this family was written. `xs` is always
 * [0,1,2,3,4] (matching the manuscript's own convention); unlike
 * `regression.linear-fit.v1`'s own x=[0,1,2,3] (whose slope is always an
 * exact multiple of 1/20), a genuine exponential fit on noisy integer
 * data does NOT reduce to a clean closed-form decimal in general — a
 * generous, explicitly tested tolerance is used instead of expecting
 * exactness.
 */

const MAX_GENERATION_ATTEMPTS = 40;
const XS: readonly [number, number, number, number, number] = [0, 1, 2, 3, 4];

export type RegressionExponentialFitParams = { ys: [number, number, number, number, number]; askFor: "a" | "percent" | "value-at-x"; evalX: number };

function buildCandidate(rng: Rng): RegressionExponentialFitParams {
  const trueB = randInt(rng, 50, 200);
  const percent = randInt(rng, 5, 35);
  const trueA = 1 + percent / 100;
  const ys = XS.map((x) => {
    const exact = trueB * Math.pow(trueA, x);
    return Math.max(1, Math.round(exact) + randInt(rng, -3, 3));
  }) as [number, number, number, number, number];
  const askFor = pick(rng, ["a", "percent", "value-at-x"] as const);
  const evalX = askFor === "value-at-x" ? randInt(rng, 0, 6) : 0;
  return { ys, askFor, evalX };
}

function validateParams(params: RegressionExponentialFitParams): string[] {
  const issues: string[] = [];
  if (params.ys.length !== 5 || params.ys.some((y) => !Number.isInteger(y) || y <= 0)) issues.push("exactly 5 positive integer y-values required");
  // Exponential regression needs a genuinely increasing-or-decreasing
  // trend to be well-conditioned — reject near-flat/noise-dominated
  // draws rather than risk an unstable or misleading fit.
  const { a } = exponentialRegression(XS, params.ys);
  if (!Number.isFinite(a) || a <= 1.01 || a >= 2) issues.push("fitted a must be a reasonable growth factor, not flat or extreme");
  if (params.askFor === "value-at-x" && (!Number.isInteger(params.evalX) || params.evalX < 0)) issues.push("evalX must be a non-negative integer for value-at-x");
  return issues;
}

function roundTo(value: number, places: number): number {
  const factor = Math.pow(10, places);
  return Math.round(value * factor) / factor;
}

export const regressionExponentialFitFamily: ExerciseFamilyDefinition<RegressionExponentialFitParams, DecimalField> = {
  familyId: "regression.exponential-fit.v1",
  generatorVersion: "regression-exponential-fit-v1",
  supportedLessonCodes: ["HF-MAT-C-13-05"],
  requiredConcepts: ["eksponentiel-regression-find-a-og-b", "fortolk-a-som-procent"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): RegressionExponentialFitParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.exponential-fit.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Independently re-derives the SAME log-linearization inline (fresh
  // Σ's over ln(y), not calling `exponentialRegression` a second time)
  // — a bug in that shared function's own implementation would still be
  // caught, not just restated.
  referenceCheck(params, answerKey) {
    const n = XS.length;
    const lnYs = params.ys.map((y) => Math.log(y));
    const sumX = XS.reduce((s, x) => s + x, 0);
    const sumLnY = lnYs.reduce((s, v) => s + v, 0);
    const sumXLnY = XS.reduce((s, x, i) => s + x * lnYs[i], 0);
    const sumXX = XS.reduce((s, x) => s + x * x, 0);
    const slope = (n * sumXLnY - sumX * sumLnY) / (n * sumXX - sumX * sumX);
    const intercept = (sumLnY - slope * sumX) / n;
    const a = Math.exp(slope);
    const b = Math.exp(intercept);
    const recomputed = params.askFor === "a" ? a : params.askFor === "percent" ? (a - 1) * 100 : b * Math.pow(a, params.evalX);
    const tolerance = params.askFor === "value-at-x" ? Math.max(1, Math.abs(recomputed) * 0.02) : 0.05;
    return { ok: Math.abs(roundTo(recomputed, 4) - answerKey.expected) < tolerance, detail: `independent recomputation gives ${recomputed}, answer key has ${answerKey.expected}` };
  },

  buildPromptDa(params) {
    const table = `x:    0  |  1  |  2  |  3  |  4\ny:    ${params.ys.join("  |  ")}`;
    if (params.askFor === "a") return `Gennemfør eksponentiel regression på dette datasæt:\n${table}\n\nBestem fremskrivningsfaktoren a i modellen f(x)=b·a^x. Angiv svaret med 3 decimaler.`;
    if (params.askFor === "percent") return `Gennemfør eksponentiel regression på dette datasæt:\n${table}\n\nHvor mange procent vokser modellen pr. x-enhed? Angiv svaret med 1 decimal.`;
    return `Gennemfør eksponentiel regression på dette datasæt:\n${table}\n\nBrug den fundne model f(x)=b·a^x til at beregne f(${params.evalX}). Angiv svaret med 1 decimal.`;
  },

  buildAnswerKey(params): DecimalField {
    const { a, b } = exponentialRegression(XS, params.ys);
    if (params.askFor === "a") return { kind: "decimal", expected: roundTo(a, 3), decimalPlaces: 3, absoluteTolerance: 0.005 };
    if (params.askFor === "percent") return { kind: "decimal", expected: roundTo((a - 1) * 100, 1), decimalPlaces: 1, absoluteTolerance: 0.3 };
    return { kind: "decimal", expected: roundTo(b * Math.pow(a, params.evalX), 1), decimalPlaces: 1, absoluteTolerance: Math.max(0.5, b * Math.pow(a, params.evalX) * 0.01) };
  },

  buildExplanationDa(params) {
    const { a, b } = exponentialRegression(XS, params.ys);
    const aR = roundTo(a, 3).toFixed(3).replace(".", ",");
    const bR = roundTo(b, 2).toFixed(2).replace(".", ",");
    if (params.askFor === "a") return `Regressionen giver a≈${aR} (og b≈${bR}): f(x)≈${bR}·${aR}^x.`;
    if (params.askFor === "percent") {
      const percent = roundTo((a - 1) * 100, 1);
      return `Regressionen giver a≈${aR}. Den procentvise ændring pr. x-enhed er (a−1)·100 ≈ (${aR}−1)·100 ≈ ${percent.toFixed(1).replace(".", ",")} %.`;
    }
    const value = roundTo(b * Math.pow(a, params.evalX), 1);
    return `Regressionen giver f(x)≈${bR}·${aR}^x. f(${params.evalX})≈${bR}·${aR}^${params.evalX}≈${value.toFixed(1).replace(".", ",")}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "percent") return ["Find først fremskrivningsfaktoren a ved eksponentiel regression, og træk derefter 1 fra og gang med 100 for at få procent."];
    if (params.askFor === "value-at-x") return ["Gennemfør regressionen for at finde a og b, og indsæt derefter den ønskede x-værdi i f(x)=b·a^x."];
    return ["Indtast x- og y-værdierne i et digitalt værktøj, og gennemfør eksponentiel regression for modeltypen f(x)=b·a^x."];
  },

  boundaryParams() {
    return [
      { ys: [100, 121, 143, 174, 208], askFor: "a", evalX: 0 }, // manuscript's own cell-count example: a≈1,20057
      { ys: [100, 121, 143, 174, 208], askFor: "percent", evalX: 0 }, // same data: ≈20,1 %
    ];
  },
};
