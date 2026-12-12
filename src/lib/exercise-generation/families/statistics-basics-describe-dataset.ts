import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { computeMean, computeMedian, computeRange, toSorted } from "@/lib/validation/statistics-task";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * statistics-basics.describe-dataset.v1 — serves HF-MAT-C-19-02
 * ("Ugrupperede observationer"), HF-MAT-C-19-07 ("Middelværdi og
 * gennemsnit"), HF-MAT-C-19-09 ("Median"), HF-MAT-C-19-14
 * ("Variationsbredde"), and HF-MAT-C-24-06 ("Indsamling og analyse af
 * egne data" — added 2026-12-12, independent-audit correction: this
 * lesson's own manuscript asks for exactly this family's core skill —
 * min/max/count/mean/median/range over a self-collected dataset, incl.
 * median-vs-mean divergence under an extreme value — a genuine reuse, not
 * a tangential one; verified before adding, not assumed). Five lessons,
 * one shared skill underneath: given a raw, unsorted dataset, extract a
 * single descriptive statistic (min/max/count/mean/median/range). Reuses
 * `computeMean`/`computeMedian`/`computeRange`/`toSorted` directly from
 * the ALREADY validated, hand-authored `statistics-task.ts` module
 * (shared with the existing `statistics_task` static exercises at
 * HF-MAT-C-19-01/19-11) rather than reimplementing this arithmetic a
 * second time. `context.catalogueCode` weights which askFor values this
 * generator favors per lesson, same precedent as `triangle-basics.area-
 * and-height.v1`; HF-MAT-C-24-06 gets no entry in that weight map, so it
 * defaults to uniform weighting across all six descriptors — correct for
 * a synthesis lesson whose own learning objective spans all of them, not
 * just one.
 */

const ASK_FOR_VALUES = ["min", "max", "count", "mean", "median", "range"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type DescribeDatasetParams = { dataset: number[]; askFor: AskFor };

function expectedValue(params: DescribeDatasetParams): number {
  const sorted = toSorted(params.dataset);
  switch (params.askFor) {
    case "min":
      return sorted[0];
    case "max":
      return sorted[sorted.length - 1];
    case "count":
      return params.dataset.length;
    case "mean":
      return computeMean(params.dataset);
    case "median":
      return computeMedian(params.dataset);
    case "range":
      return computeRange(params.dataset);
  }
}

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): DescribeDatasetParams {
  const n = randInt(rng, 5, 10);
  const dataset = Array.from({ length: n }, () => randInt(rng, 0, 20));
  const weighted = ASK_FOR_VALUES.filter((a) => (askForWeights[a] ?? 1) > 0);
  const totalWeight = weighted.reduce((sum, a) => sum + (askForWeights[a] ?? 1), 0);
  let r = rng() * totalWeight;
  let askFor: AskFor = weighted[0];
  for (const a of weighted) {
    r -= askForWeights[a] ?? 1;
    if (r <= 0) {
      askFor = a;
      break;
    }
  }
  return { dataset, askFor };
}

function validateParams(params: DescribeDatasetParams): string[] {
  const issues: string[] = [];
  if (params.dataset.length < 2) issues.push("dataset must have at least 2 observations");
  if (!params.dataset.every((v) => Number.isFinite(v) && v >= 0)) issues.push("every observation must be a finite, non-negative number");
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-19-02": { min: 3, max: 3, count: 3, mean: 0.3, median: 0.3, range: 0.3 },
  "HF-MAT-C-19-07": { mean: 5, min: 0.3, max: 0.3, count: 0.3, median: 0.3, range: 0.3 },
  "HF-MAT-C-19-09": { median: 5, min: 0.3, max: 0.3, count: 0.3, mean: 0.3, range: 0.3 },
  "HF-MAT-C-19-14": { range: 5, min: 0.5, max: 0.5, count: 0.3, mean: 0.3, median: 0.3 },
};

const MAX_GENERATION_ATTEMPTS = 20;

export const statisticsBasicsDescribeDatasetFamily: ExerciseFamilyDefinition<DescribeDatasetParams, DecimalField> = {
  familyId: "statistics-basics.describe-dataset.v1",
  generatorVersion: "statistics-basics-describe-dataset-v1",
  supportedLessonCodes: ["HF-MAT-C-19-02", "HF-MAT-C-19-07", "HF-MAT-C-19-09", "HF-MAT-C-19-14", "HF-MAT-C-24-06"],
  requiredConcepts: ["ugrupperede-observationer", "middelvaerdi", "median", "variationsbredde"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): DescribeDatasetParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-basics.describe-dataset.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation via a fresh sort + plain arithmetic, not
    // a call to this file's own `expectedValue` (which itself just
    // delegates to the shared module) — still a genuinely separate code
    // path from computeMean/computeMedian/computeRange's own internals.
    const sorted = [...params.dataset].sort((a, b) => a - b);
    let expected: number;
    if (params.askFor === "min") expected = sorted[0];
    else if (params.askFor === "max") expected = sorted[sorted.length - 1];
    else if (params.askFor === "count") expected = params.dataset.length;
    else if (params.askFor === "mean") expected = params.dataset.reduce((s, v) => s + v, 0) / params.dataset.length;
    else if (params.askFor === "range") expected = sorted[sorted.length - 1] - sorted[0];
    else {
      const mid = Math.floor(sorted.length / 2);
      expected = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
    }
    return verifyByRecomputation(answerKey.expected, expected, 0.01, "statistics-basics.describe-dataset.v1");
  },

  buildPromptDa(params) {
    const list = params.dataset.join(", ");
    switch (params.askFor) {
      case "min":
        return `Et datasæt har observationerne ${list}. Hvad er den mindste observation (min)?`;
      case "max":
        return `Et datasæt har observationerne ${list}. Hvad er den største observation (max)?`;
      case "count":
        return `Et datasæt har observationerne ${list}. Hvor mange observationer er der?`;
      case "mean":
        return `Et datasæt har observationerne ${list}. Find middelværdien (gennemsnittet). (afrund til 2 decimaler)`;
      case "median":
        return `Et datasæt har observationerne ${list}. Find medianen.`;
      case "range":
        return `Et datasæt har observationerne ${list}. Find variationsbredden (VB = max − min).`;
    }
  },

  buildAnswerKey(params): DecimalField {
    const raw = expectedValue(params);
    const decimalPlaces = params.askFor === "mean" || params.askFor === "median" ? 2 : 0;
    const rounded = Math.round(raw * 10 ** decimalPlaces) / 10 ** decimalPlaces;
    return { kind: "decimal", expected: rounded, decimalPlaces, absoluteTolerance: decimalPlaces === 0 ? 0 : 0.01 };
  },

  buildExplanationDa(params) {
    const sorted = toSorted(params.dataset);
    switch (params.askFor) {
      case "min":
        return `Sorteret: ${sorted.join(", ")}. Den mindste observation (min) er ${sorted[0]}.`;
      case "max":
        return `Sorteret: ${sorted.join(", ")}. Den største observation (max) er ${sorted[sorted.length - 1]}.`;
      case "count":
        return `Der er ${params.dataset.length} observationer i datasættet — hver registreret værdi tæller med, også gentagelser og nuller.`;
      case "mean": {
        const sum = params.dataset.reduce((s, v) => s + v, 0);
        const mean = sum / params.dataset.length;
        const rounded = Math.round(mean * 100) / 100;
        const sign = Math.abs(mean - rounded) < 1e-9 ? "=" : "≈";
        return `Middelværdi = (${params.dataset.join(" + ")}) / ${params.dataset.length} = ${sum} / ${params.dataset.length} ${sign} ${formatNumberDa(rounded)}.`;
      }
      case "median": {
        const n = sorted.length;
        const mid = Math.floor(n / 2);
        return n % 2 === 0
          ? `Sorteret: ${sorted.join(", ")}. De to midterste er ${sorted[mid - 1]} og ${sorted[mid]}. Median = (${sorted[mid - 1]}+${sorted[mid]})/2 = ${formatNumberDa(Math.round(computeMedian(params.dataset) * 100) / 100)}.`
          : `Sorteret: ${sorted.join(", ")}. Den midterste observation er ${sorted[mid]}, så medianen er ${sorted[mid]}.`;
      }
      case "range":
        return `Sorteret: ${sorted.join(", ")}. VB = max − min = ${sorted[sorted.length - 1]} − ${sorted[0]} = ${sorted[sorted.length - 1] - sorted[0]}.`;
    }
  },

  buildHintsDa(params) {
    switch (params.askFor) {
      case "min":
      case "max":
        return ["Sortér observationerne fra mindst til størst, og se på den relevante ende af rækken."];
      case "count":
        return ["Tæl samtlige observationer — også gentagelser og en eventuel observation med værdien 0."];
      case "mean":
        return ["Læg alle observationerne sammen, og dividér med antallet af observationer."];
      case "median":
        return ["Sortér først. Ved et ulige antal observationer: den midterste. Ved et lige antal: gennemsnittet af de to midterste."];
      case "range":
        return ["Variationsbredden er den største observation minus den mindste (VB = max − min)."];
    }
  },

  boundaryParams() {
    return [
      { dataset: [3, 1, 4, 2, 3, 0, 2, 5], askFor: "min" }, // manuscript 19-02: min=0
      { dataset: [3, 1, 4, 2, 3, 0, 2, 5], askFor: "max" }, // manuscript 19-02: max=5
      { dataset: [2, 4, 6, 8, 10], askFor: "mean" }, // manuscript 19-07: mean=6
      { dataset: [9, 3, 11, 1, 7], askFor: "median" }, // manuscript 19-09: median=7
      { dataset: [18, 12, 21, 16, 15], askFor: "range" }, // manuscript 19-14: VB=9
    ];
  },
};
