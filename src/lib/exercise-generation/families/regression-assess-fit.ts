import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * regression.assess-fit.v1 — HF-MAT-C-13-10 ("Vurdering af modellens
 * kvalitet"). The manuscript's own central idea (recognizing a
 * SYSTEMATIC pattern across several residuals) is a multi-point,
 * qualitative judgment this single-text-answer architecture cannot
 * grade directly — this family instead asks for a concrete,
 * deterministic sub-skill built on the same deviation calculation
 * `regression.deviation.v1` already uses: across a 5-point dataset,
 * which x-value has the numerically LARGEST deviation. Generation
 * deliberately gives one point a clearly larger deviation magnitude
 * than the other four, so the answer is always unambiguous (no tie).
 */

const MAX_GENERATION_ATTEMPTS = 20;
const XS: readonly [number, number, number, number, number] = [0, 1, 2, 3, 4];

export type RegressionAssessFitParams = { a: number; b: number; ys: [number, number, number, number, number] };

function deviationsOf(params: RegressionAssessFitParams): number[] {
  return XS.map((x, i) => params.ys[i] - (params.a * x + params.b));
}

function buildCandidate(rng: Rng): RegressionAssessFitParams {
  const a = randInt(rng, 5, 25);
  const b = randInt(rng, 50, 150);
  const winnerIndex = randInt(rng, 0, 4);
  const winnerMag = randInt(rng, 16, 25);
  const deviations: number[] = [];
  for (let i = 0; i < 5; i++) {
    const sign = rng() < 0.5 ? -1 : 1;
    deviations.push(i === winnerIndex ? sign * winnerMag : sign * randInt(rng, 2, 12));
  }
  const ys = XS.map((x, i) => a * x + b + deviations[i]) as [number, number, number, number, number];
  return { a, b, ys };
}

function validateParams(params: RegressionAssessFitParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.a) || params.a <= 0) issues.push("a must be a positive integer");
  if (!Number.isInteger(params.b) || params.b <= 0) issues.push("b must be a positive integer");
  if (params.ys.length !== 5 || params.ys.some((y) => !Number.isInteger(y) || y <= 0)) issues.push("exactly 5 positive integer y-values required");
  const magnitudes = deviationsOf(params).map((d) => Math.abs(d));
  const sorted = [...magnitudes].sort((x, y) => y - x);
  if (sorted[0] === sorted[1]) issues.push("the largest-magnitude deviation must be unique (no tie)");
  return issues;
}

function argmaxAbs(values: number[]): number {
  let bestIndex = 0;
  for (let i = 1; i < values.length; i++) {
    if (Math.abs(values[i]) > Math.abs(values[bestIndex])) bestIndex = i;
  }
  return bestIndex;
}

export const regressionAssessFitFamily: ExerciseFamilyDefinition<RegressionAssessFitParams, DecimalField> = {
  familyId: "regression.assess-fit.v1",
  generatorVersion: "regression-assess-fit-v1",
  supportedLessonCodes: ["HF-MAT-C-13-10"],
  requiredConcepts: ["afvigelser-ved-hvert-punkt", "stoerste-numeriske-afvigelse"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): RegressionAssessFitParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.assess-fit.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Recomputes every deviation and the argmax from scratch, in a fresh
  // loop over the raw params (never calling `deviationsOf`/`argmaxAbs`
  // again) — a bug in either of those shared helpers would still be
  // caught, not just restated.
  referenceCheck(params, answerKey) {
    const fresh: number[] = [];
    for (let i = 0; i < XS.length; i++) fresh.push(params.ys[i] - (params.a * XS[i] + params.b));
    let bestIndex = 0;
    for (let i = 1; i < fresh.length; i++) if (Math.abs(fresh[i]) > Math.abs(fresh[bestIndex])) bestIndex = i;
    const recomputedX = XS[bestIndex];
    if (recomputedX !== answerKey.expected) {
      return { ok: false, detail: `independent recomputation finds the largest deviation at x=${recomputedX}, but the answer key claims x=${answerKey.expected}` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    const table = `x:    0  |  1  |  2  |  3  |  4\ny:    ${params.ys.join("  |  ")}`;
    return `En lineær model er f(x) = ${params.a}x + ${params.b}. Her er fem observationer:\n${table}\n\nVed hvilken x-værdi er den numerisk største afvigelse (|Δy|)?`;
  },

  buildAnswerKey(params): DecimalField {
    const deviations = deviationsOf(params);
    return { kind: "decimal", expected: XS[argmaxAbs(deviations)], decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const deviations = deviationsOf(params);
    const lines = XS.map((x, i) => `x=${x}: Δy=${params.ys[i]}−(${params.a}·${x}+${params.b})=${deviations[i] >= 0 ? "+" : ""}${deviations[i]}`);
    const bestIndex = argmaxAbs(deviations);
    return `${lines.join("; ")}. Den numerisk største afvigelse er |${deviations[bestIndex]}|, ved x=${XS[bestIndex]}.`;
  },

  buildHintsDa() {
    return ["Beregn modelværdien og afvigelsen Δy=y_obs−y_model ved hvert af de fem punkter, og sammenlign deres NUMERISKE størrelse (uden fortegn)."];
  },

  boundaryParams() {
    // Adapted from the manuscript's own produktion example (f(x)=25x+90,
    // ys=100,110,130,160,200) — its own afvigelser are +10,-5,-10,-5,+10,
    // a genuine TIE between x=0 and x=4 that this family's own
    // validateParams correctly refuses (an ambiguous "the largest" would
    // make the question ungradable). The last y is nudged from 200 to
    // 206 (deviation +16) purely to break that tie for a clean, single-
    // answer boundary instance; every other number is the manuscript's own.
    return [{ a: 25, b: 90, ys: [100, 110, 130, 160, 206] }];
  },
};
