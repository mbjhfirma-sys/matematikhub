import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { AnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { computeQuartiles } from "@/lib/validation/statistics-task";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * statistics-quartiles.outlier-classification.v1 — HF-MAT-C-19-16
 * ("Outliers"). The formelsamling's own rule, reproduced exactly: an
 * observation is an outlier if it lies STRICTLY below Q1−1,5·KB or
 * STRICTLY above Q3+1,5·KB (never "at or beyond" — the manuscript is
 * explicit that a value exactly on a bound is not an outlier). Three
 * templates: compute either bound, or classify whether a given target
 * value is an outlier.
 */

const ASK_FOR_VALUES = ["nedre-graense", "oevre-graense", "er-outlier"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type OutlierClassificationParams = { dataset: number[]; targetValue: number; askFor: AskFor };

function bounds(dataset: number[]): { lower: number; upper: number } {
  const { q1, q3 } = computeQuartiles(dataset);
  const kb = q3 - q1;
  return { lower: q1 - 1.5 * kb, upper: q3 + 1.5 * kb };
}

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): OutlierClassificationParams {
  const n = pick(rng, [7, 9, 11] as const); // odd, matching the manuscript's own worked examples exactly
  const step = randInt(rng, 1, 3);
  const start = randInt(rng, 1, 5);
  const baseDataset = Array.from({ length: n - 1 }, (_, i) => start + i * step);
  const { lower, upper } = bounds(baseDataset);

  const makeOutlier = rng() < 0.5;
  // A clear margin (at least 2) on either side of the exact bound keeps
  // every RANDOMLY generated instance unambiguous — the exact boundary
  // itself (a value exactly at a bound is NOT an outlier, per the
  // manuscript's own strict-inequality rule) is covered by
  // `boundaryParams` instead, not by random generation.
  const targetValue = makeOutlier ? Math.ceil(upper) + randInt(rng, 2, 15) : Math.max(baseDataset[baseDataset.length - 1] + 1, Math.round((lower + upper) / 2));
  const dataset = [...baseDataset, targetValue].sort((a, b) => a - b);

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
  return { dataset, targetValue, askFor };
}

function validateParams(params: OutlierClassificationParams): string[] {
  const issues: string[] = [];
  if (params.dataset.length < 5) issues.push("dataset must have at least 5 observations");
  if (!params.dataset.includes(params.targetValue)) issues.push("targetValue must be one of the dataset's own observations");
  const { lower, upper } = bounds(params.dataset);
  const margin = Math.min(Math.abs(params.targetValue - lower), Math.abs(params.targetValue - upper));
  if (margin < 1) issues.push("generated instance is too close to an outlier boundary — the dedicated boundary case covers that, not random generation");
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-19-16": { "er-outlier": 4, "nedre-graense": 1, "oevre-graense": 1 },
};

const MAX_GENERATION_ATTEMPTS = 20;

export const statisticsQuartilesOutlierClassificationFamily: ExerciseFamilyDefinition<OutlierClassificationParams, AnswerField> = {
  familyId: "statistics-quartiles.outlier-classification.v1",
  generatorVersion: "statistics-quartiles-outlier-classification-v1",
  supportedLessonCodes: ["HF-MAT-C-19-16"],
  requiredConcepts: ["outlier-graenser", "halvanden-gange-kvartilbredde"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  generateParams(rng: Rng, context: ExerciseLessonContext): OutlierClassificationParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-quartiles.outlier-classification.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation: re-derives Q1/Q3 via a fresh lower/
    // upper-half split, not via computeQuartiles itself.
    const sorted = [...params.dataset].sort((a, b) => a - b);
    const n = sorted.length;
    const mid = Math.floor(n / 2);
    const lowerHalf = sorted.slice(0, mid);
    const upperHalf = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
    const medianOf = (arr: number[]) => (arr.length % 2 === 0 ? (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2 : arr[Math.floor(arr.length / 2)]);
    const q1 = medianOf(lowerHalf);
    const q3 = medianOf(upperHalf);
    const kb = q3 - q1;
    const lower = q1 - 1.5 * kb;
    const upper = q3 + 1.5 * kb;
    if (params.askFor === "er-outlier") {
      const expected = params.targetValue < lower || params.targetValue > upper ? "ja" : "nej";
      const claimed = (answerKey as { kind: "categorical"; accepted: string[] }).accepted[0];
      return claimed === expected ? { ok: true } : { ok: false, detail: `outlier-classification: independently recomputed "${expected}", but the answer key claims "${claimed}"` };
    }
    const expected = params.askFor === "nedre-graense" ? lower : upper;
    return verifyByRecomputation((answerKey as { kind: "decimal"; expected: number }).expected, expected, 0.02, "statistics-quartiles.outlier-classification.v1");
  },

  buildPromptDa(params) {
    const list = params.dataset.join(", ");
    if (params.askFor === "nedre-graense") return `Et sorteret datasæt er: ${list}. Find den nedre outliergrænse (Q1 − 1,5·KB), efter formelsamlingens metode. (afrund til 2 decimaler)`;
    if (params.askFor === "oevre-graense") return `Et sorteret datasæt er: ${list}. Find den øvre outliergrænse (Q3 + 1,5·KB), efter formelsamlingens metode. (afrund til 2 decimaler)`;
    return `Et sorteret datasæt er: ${list}. Er observationen ${params.targetValue} en outlier, efter formelsamlingens kriterium? (ja/nej)`;
  },

  buildAnswerKey(params): AnswerField {
    const { lower, upper } = bounds(params.dataset);
    if (params.askFor === "er-outlier") {
      const isOutlier = params.targetValue < lower || params.targetValue > upper;
      return { kind: "categorical", accepted: [isOutlier ? "ja" : "nej"], caseInsensitive: true };
    }
    const raw = params.askFor === "nedre-graense" ? lower : upper;
    return { kind: "decimal", expected: Math.round(raw * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const { q1, q3 } = computeQuartiles(params.dataset);
    const kb = q3 - q1;
    const { lower, upper } = bounds(params.dataset);
    const base = `Q1=${formatNumberDa(q1)}, Q3=${formatNumberDa(q3)}, så KB=Q3−Q1=${formatNumberDa(kb)}. 1,5·KB=${formatNumberDa(Math.round(kb * 1.5 * 100) / 100)}.`;
    if (params.askFor === "nedre-graense") return `${base} Nedre grænse = Q1 − 1,5·KB = ${formatNumberDa(q1)} − ${formatNumberDa(Math.round(kb * 1.5 * 100) / 100)} = ${formatNumberDa(Math.round(lower * 100) / 100)}.`;
    if (params.askFor === "oevre-graense") return `${base} Øvre grænse = Q3 + 1,5·KB = ${formatNumberDa(q3)} + ${formatNumberDa(Math.round(kb * 1.5 * 100) / 100)} = ${formatNumberDa(Math.round(upper * 100) / 100)}.`;
    const isOutlier = params.targetValue < lower || params.targetValue > upper;
    return `${base} Grænserne er ${formatNumberDa(Math.round(lower * 100) / 100)} og ${formatNumberDa(Math.round(upper * 100) / 100)}. Observationen ${params.targetValue} ligger ${isOutlier ? "UDEN FOR" : "INDEN FOR"} grænserne, så den er ${isOutlier ? "en outlier" : "ikke en outlier"}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "er-outlier") return ["Find først Q1, Q3 og kvartilbredden (KB). Beregn dernæst grænserne Q1−1,5·KB og Q3+1,5·KB, og sammenlign den givne observation med dem."];
    return ["Find først Q1 og Q3 efter formelsamlingens metode, og brug derefter kvartilbredden (KB=Q3−Q1) i grænseformlen."];
  },

  boundaryParams() {
    return [
      { dataset: [1, 2, 2, 3, 4, 5, 6, 7, 30], targetValue: 30, askFor: "er-outlier" }, // manuscript's own example: 30 IS an outlier (>13,25)
      { dataset: [1, 2, 2, 3, 4, 5, 6, 7, 30], targetValue: 30, askFor: "oevre-graense" }, // manuscript: upper=13,25
      { dataset: [1, 2, 2, 3, 4, 5, 6, 7, 30], targetValue: 7, askFor: "er-outlier" }, // not an outlier (within bounds)
    ];
  },
};
