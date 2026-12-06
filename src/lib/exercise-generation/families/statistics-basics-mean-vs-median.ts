import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { AnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { computeMean, computeMedian } from "@/lib/validation/statistics-task";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * statistics-basics.mean-vs-median.v1 — HF-MAT-C-19-10 ("Forskellen
 * mellem median og middelværdi"). Reproduces the manuscript's own
 * construction exactly: a baseline dataset, then ONE extreme value
 * replacing the largest observation. Three templates: compute the new
 * mean, compute the new median, or identify which of the two statistics
 * stayed unaffected — the last is a genuinely well-defined, always-true
 * fact by construction (replacing the maximum with an even larger value
 * never changes which sorted position(s) the median reads from, so the
 * median is provably unchanged, while the mean always shifts because
 * every value enters its sum).
 */

const STATS = ["mean", "median", "unaffected"] as const;
type AskFor = (typeof STATS)[number];

export type MeanVsMedianParams = { baseDataset: number[]; outlierValue: number; askFor: AskFor };

function modifiedDataset(params: MeanVsMedianParams): number[] {
  const copy = [...params.baseDataset];
  copy[copy.length - 1] = params.outlierValue;
  return copy;
}

function buildCandidate(rng: Rng): MeanVsMedianParams {
  const n = randInt(rng, 4, 6);
  const step = randInt(rng, 1, 4);
  const start = randInt(rng, 1, 10);
  const baseDataset = Array.from({ length: n }, (_, i) => start + i * step); // already sorted ascending
  const outlierValue = baseDataset[n - 1] + randInt(rng, 20, 80);
  return { baseDataset, outlierValue, askFor: pick(rng, STATS) };
}

function validateParams(params: MeanVsMedianParams): string[] {
  const issues: string[] = [];
  if (params.baseDataset.length < 3) issues.push("baseDataset must have at least 3 observations");
  for (let i = 1; i < params.baseDataset.length; i++) {
    if (params.baseDataset[i] <= params.baseDataset[i - 1]) issues.push("baseDataset must be strictly increasing (already sorted, no ties)");
  }
  if (!(params.outlierValue > params.baseDataset[params.baseDataset.length - 1])) issues.push("outlierValue must be strictly greater than every value in baseDataset");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const statisticsBasicsMeanVsMedianFamily: ExerciseFamilyDefinition<MeanVsMedianParams, AnswerField> = {
  familyId: "statistics-basics.mean-vs-median.v1",
  generatorVersion: "statistics-basics-mean-vs-median-v1",
  supportedLessonCodes: ["HF-MAT-C-19-10"],
  requiredConcepts: ["middelvaerdi-vs-median", "robusthed-over-for-ekstremvaerdier"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): MeanVsMedianParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-basics.mean-vs-median.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const dataset = modifiedDataset(params);
    if (params.askFor === "unaffected") {
      const claimed = (answerKey as { kind: "categorical"; accepted: string[] }).accepted[0];
      return claimed === "median" ? { ok: true } : { ok: false, detail: `mean-vs-median: "median" is always the unaffected statistic when only the maximum grows, but the answer key claims "${claimed}"` };
    }
    const sorted = [...dataset].sort((a, b) => a - b);
    const expected = params.askFor === "mean" ? dataset.reduce((s, v) => s + v, 0) / dataset.length : computeMedian(sorted);
    return verifyByRecomputation((answerKey as { kind: "decimal"; expected: number }).expected, expected, 0.01, "statistics-basics.mean-vs-median.v1");
  },

  buildPromptDa(params) {
    const dataset = modifiedDataset(params);
    const list = dataset.join(", ");
    if (params.askFor === "mean") return `Et datasæt har observationerne ${list}. Find middelværdien. (afrund til 2 decimaler)`;
    if (params.askFor === "median") return `Et datasæt har observationerne ${list}. Find medianen.`;
    return `Et datasæt har observationerne ${list}. Den sidste observation er netop blevet ændret til en meget større værdi, mens de øvrige er uændrede. Hvilket af de to mål — middelværdien eller medianen — er UÆNDRET af denne ændring?`;
  },

  buildAnswerKey(params): AnswerField {
    if (params.askFor === "unaffected") return { kind: "categorical", accepted: ["median"], caseInsensitive: true };
    const dataset = modifiedDataset(params);
    const raw = params.askFor === "mean" ? computeMean(dataset) : computeMedian(dataset);
    const decimalPlaces = params.askFor === "mean" ? 2 : 2;
    return { kind: "decimal", expected: Math.round(raw * 10 ** decimalPlaces) / 10 ** decimalPlaces, decimalPlaces, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const dataset = modifiedDataset(params);
    if (params.askFor === "mean") {
      const sum = dataset.reduce((s, v) => s + v, 0);
      const mean = sum / dataset.length;
      const rounded = Math.round(mean * 100) / 100;
      const sign = Math.abs(mean - rounded) < 1e-9 ? "=" : "≈";
      return `Middelværdi = (${dataset.join(" + ")}) / ${dataset.length} = ${sum} / ${dataset.length} ${sign} ${formatNumberDa(rounded)}.`;
    }
    if (params.askFor === "median") {
      const sorted = [...dataset].sort((a, b) => a - b);
      return `Sorteret: ${sorted.join(", ")}. Medianen afhænger kun af den/de midterste placering(er), ikke af hvor stor den yderste værdi er — medianen er ${formatNumberDa(computeMedian(sorted))}.`;
    }
    return (
      `Medianen er UÆNDRET: den ser kun på den/de midterste placering(er) i den sorterede række, og den ændrede observation er stadig den allerstørste — dens placering sidst i rækken ændrer sig ikke, kun dens værdi. ` +
      `Middelværdien derimod ÆNDRER sig, fordi alle observationsværdier indgår direkte i summen — en meget stor værdi trækker middelværdien opad.`
    );
  },

  buildHintsDa(params) {
    if (params.askFor === "unaffected") return ["Overvej, om hver statistik bruger observationernes PLACERING i den sorterede række, eller deres faktiske STØRRELSE."];
    if (params.askFor === "mean") return ["Læg alle observationerne sammen, og dividér med antallet af observationer."];
    return ["Sortér observationerne, og find den/de midterste."];
  },

  boundaryParams() {
    return [
      { baseDataset: [20, 22, 24, 26, 28], outlierValue: 108, askFor: "mean" }, // manuscript: mean=40
      { baseDataset: [20, 22, 24, 26, 28], outlierValue: 108, askFor: "median" }, // manuscript: median=24 (unchanged)
      { baseDataset: [20, 22, 24, 26, 28], outlierValue: 108, askFor: "unaffected" },
    ];
  },
};
