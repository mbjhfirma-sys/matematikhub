import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * statistics-chart-type.classify.v1 — HF-MAT-C-20-09 ("Forskellen
 * mellem histogram og søjlediagram"). A real chart (either a discrete
 * bar chart via `StatisticalChartBoard`'s `"bar"` kind, or a histogram
 * via its `"histogram"` kind — both already wired for other families)
 * is rendered, and the student must name which of the two it is. The
 * chart itself is the only data source — this deliberately tests
 * reading the x-axis (does it show separate values with gaps, or
 * touching intervals?), not recalling a definition from text.
 */

export type ChartTypeClassifyParams =
  | { chartKind: "bar"; categories: number[]; heights: number[] }
  | { chartKind: "histogram"; boundaries: number[]; frequencies: number[] };

function buildBarCandidate(rng: Rng): ChartTypeClassifyParams {
  const categories = [0, 1, 2, 3];
  const heights = categories.map(() => randInt(rng, 2, 15));
  return { chartKind: "bar", categories, heights };
}

function buildHistogramCandidate(rng: Rng): ChartTypeClassifyParams {
  const start = randInt(rng, 0, 10);
  const width = randInt(rng, 8, 12);
  const intervalCount = randInt(rng, 3, 4);
  const boundaries = Array.from({ length: intervalCount + 1 }, (_, i) => start + i * width);
  const raw = Array.from({ length: intervalCount }, () => randInt(rng, 5, 35));
  const total = raw.reduce((s, v) => s + v, 0);
  const frequencies = raw.map((v) => Math.round((v / total) * 100));
  const diff = 100 - frequencies.reduce((s, v) => s + v, 0);
  frequencies[0] += diff;
  return { chartKind: "histogram", boundaries, frequencies };
}

function validateParams(params: ChartTypeClassifyParams): string[] {
  const issues: string[] = [];
  if (params.chartKind === "bar") {
    if (params.categories.length !== params.heights.length) issues.push("categories and heights must have the same length");
    if (new Set(params.categories).size !== params.categories.length) issues.push("categories must be distinct");
    if (params.heights.some((h) => h <= 0)) issues.push("every height must be positive");
  } else {
    if (params.frequencies.length !== params.boundaries.length - 1) issues.push("frequencies must have one entry per interval");
    if (Math.abs(params.frequencies.reduce((s, v) => s + v, 0) - 100) > 1e-6) issues.push("frequencies must sum to 100");
    if (params.frequencies.some((f) => f <= 0)) issues.push("every frequency must be positive");
  }
  return issues;
}

export const statisticsChartTypeClassifyFamily: ExerciseFamilyDefinition<ChartTypeClassifyParams, CategoricalField> = {
  familyId: "statistics-chart-type.classify.v1",
  generatorVersion: "statistics-chart-type-classify-v1",
  supportedLessonCodes: ["HF-MAT-C-20-09"],
  requiredConcepts: ["soejlediagram-vs-histogram"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ChartTypeClassifyParams {
    const candidate = rng() < 0.5 ? buildBarCandidate(rng) : buildHistogramCandidate(rng);
    if (validateParams(candidate).length === 0) return candidate;
    throw new Error("statistics-chart-type.classify.v1: generated an invalid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expected = params.chartKind === "bar" ? "søjlediagram" : "histogram";
    const claimed = answerKey.accepted[0];
    if (claimed !== expected) {
      return { ok: false, detail: `chart-type-classify: chartKind="${params.chartKind}" independently classifies as "${expected}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa() {
    return "Figuren nedenfor viser resultatet af en statistisk undersøgelse. Er diagrammet et søjlediagram eller et histogram?";
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: params.chartKind === "bar" ? ["søjlediagram"] : ["histogram"], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    if (params.chartKind === "bar") {
      return "Søjlerne har mellemrum imellem sig, fordi den vandrette akse viser særskilte, adskilte observationsværdier — det er et søjlediagram.";
    }
    return "Blokkene ligger lige op ad hinanden uden mellemrum, fordi den vandrette akse viser sammenhængende intervaller — det er et histogram.";
  },

  buildHintsDa() {
    return [
      "Kig på den vandrette akse: viser den særskilte tal (fx antal personer), eller sammenhængende intervaller (fx aldersgrupper)?",
      "Et søjlediagram har mellemrum mellem søjlerne. Et histogram har ikke mellemrum mellem blokkene.",
    ];
  },

  boundaryParams() {
    return [
      { chartKind: "bar", categories: [0, 1, 2, 3], heights: [3, 5, 4, 2] }, // manuscript's own kæledyr example
      { chartKind: "histogram", boundaries: [0, 10, 20, 30], frequencies: [20, 50, 30] }, // manuscript's own transporttid example
    ];
  },
};
