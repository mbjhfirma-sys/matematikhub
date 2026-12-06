import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { linearRegression } from "@/lib/math/regression";

/**
 * regression.linear-fit.v1 — HF-MAT-C-13-04 ("Lineær regression"). The
 * first family needing genuine least-squares regression
 * (`src/lib/math/regression.ts`'s own `linearRegression`, built and
 * verified against this exact lesson's own manuscript numbers — see
 * that module's doc comment). `xs` is always exactly [0,1,2,3]
 * (matching the manuscript's own convention): for this specific x-set,
 * the least-squares slope a=(4Σxy−ΣxΣy)/20 is ALWAYS an exact multiple
 * of 1/20 for integer y-data (confirmed numerically before writing this
 * family), so rounding to 2 decimals never hides a genuinely repeating
 * fraction — a deliberate design choice, not an accident.
 */

const MAX_GENERATION_ATTEMPTS = 40;
const XS: readonly [number, number, number, number] = [0, 1, 2, 3];

export type RegressionLinearFitParams = { ys: [number, number, number, number]; askFor: "slope" | "intercept" | "value-at-x"; evalX: number };

function buildCandidate(rng: Rng): RegressionLinearFitParams {
  const trueA = randInt(rng, 2, 9);
  const trueB = randInt(rng, 10, 49);
  const ys = XS.map((x) => trueA * x + trueB + randInt(rng, -3, 3)) as [number, number, number, number];
  const askFor = pick(rng, ["slope", "intercept", "value-at-x"] as const);
  const evalX = askFor === "value-at-x" ? randInt(rng, 0, 5) : 0;
  return { ys, askFor, evalX };
}

function validateParams(params: RegressionLinearFitParams): string[] {
  const issues: string[] = [];
  if (params.ys.length !== 4 || params.ys.some((y) => !Number.isInteger(y) || y <= 0)) issues.push("exactly 4 positive integer y-values required");
  if (params.askFor === "value-at-x" && (!Number.isInteger(params.evalX) || params.evalX < 0)) issues.push("evalX must be a non-negative integer for value-at-x");
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export const regressionLinearFitFamily: ExerciseFamilyDefinition<RegressionLinearFitParams, DecimalField> = {
  familyId: "regression.linear-fit.v1",
  generatorVersion: "regression-linear-fit-v1",
  supportedLessonCodes: ["HF-MAT-C-13-04"],
  requiredConcepts: ["lineaer-regression-find-a-og-b", "brug-model-til-at-beregne-vaerdi"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): RegressionLinearFitParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.linear-fit.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Independently recomputes the regression via the SAME formula but
  // from freshly-summed Σ's written out longhand here — not calling
  // `linearRegression` again — so a bug in that shared function's own
  // implementation would still be caught, not just restated.
  referenceCheck(params, answerKey) {
    const n = 4;
    const sumX = XS.reduce((s, x) => s + x, 0);
    const sumY = params.ys.reduce((s, y) => s + y, 0);
    const sumXY = XS.reduce((s, x, i) => s + x * params.ys[i], 0);
    const sumXX = XS.reduce((s, x) => s + x * x, 0);
    const a = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
    const b = (sumY - a * sumX) / n;
    const recomputed = params.askFor === "slope" ? a : params.askFor === "intercept" ? b : a * params.evalX + b;
    return { ok: Math.abs(roundTo2(recomputed) - answerKey.expected) < 0.02, detail: `independent recomputation gives ${recomputed}, answer key has ${answerKey.expected}` };
  },

  buildPromptDa(params) {
    const table = `x:    0  |  1  |  2  |  3\ny:    ${params.ys.join("  |  ")}`;
    if (params.askFor === "slope") return `Gennemfør lineær regression på dette datasæt:\n${table}\n\nBestem hældningskoefficienten a i modellen f(x)=ax+b. Angiv svaret med 2 decimaler.`;
    if (params.askFor === "intercept") return `Gennemfør lineær regression på dette datasæt:\n${table}\n\nBestem begyndelsesværdien b i modellen f(x)=ax+b. Angiv svaret med 2 decimaler.`;
    return `Gennemfør lineær regression på dette datasæt:\n${table}\n\nBrug den fundne model f(x)=ax+b til at beregne f(${params.evalX}). Angiv svaret med 2 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    const { a, b } = linearRegression(XS, params.ys);
    const expected = params.askFor === "slope" ? a : params.askFor === "intercept" ? b : a * params.evalX + b;
    return { kind: "decimal", expected: roundTo2(expected), decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const { a, b } = linearRegression(XS, params.ys);
    const aR = roundTo2(a).toFixed(2).replace(".", ",");
    const bR = roundTo2(b).toFixed(2).replace(".", ",");
    if (params.askFor === "slope") return `Regressionen giver a=${aR} (og b=${bR}): f(x)=${aR}x+${bR}. Hældningskoefficienten a er ${aR}.`;
    if (params.askFor === "intercept") return `Regressionen giver a=${aR} og b=${bR}: f(x)=${aR}x+${bR}. Begyndelsesværdien b er ${bR}.`;
    const value = roundTo2(a * params.evalX + b);
    return `Regressionen giver f(x)=${aR}x+${bR}. f(${params.evalX})=${aR}·${params.evalX}+${bR}=${value.toFixed(2).replace(".", ",")}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "value-at-x") return ["Gennemfør regressionen for at finde a og b, og indsæt derefter den ønskede x-værdi i f(x)=ax+b."];
    return ["Indtast x- og y-værdierne i et digitalt værktøj, og gennemfør lineær regression for modeltypen f(x)=ax+b."];
  },

  boundaryParams() {
    return [
      { ys: [31, 35, 41, 49], askFor: "slope", evalX: 0 }, // manuscript's own library example: a=6
      { ys: [31, 35, 41, 49], askFor: "intercept", evalX: 0 }, // same data: b=30
      { ys: [31, 35, 41, 49], askFor: "value-at-x", evalX: 4 }, // fremskrivning: f(4)=54
    ];
  },
};
