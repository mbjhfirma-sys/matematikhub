import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { computeQuartiles, toSorted } from "@/lib/validation/statistics-task";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * statistics-quartiles.quartile-set.v1 — serves HF-MAT-C-19-12
 * ("Kvartilsæt"), HF-MAT-C-19-13 ("Udvidet kvartilsæt"), and
 * HF-MAT-C-19-15 ("Kvartilbredde"). All three read from the SAME
 * five-number summary (min, Q1, median, Q3, max) of a sorted dataset —
 * 19-12 asks for the three central values, 19-13 adds min/max, 19-15
 * asks for Q3−Q1. Reuses `computeQuartiles`/`toSorted` directly from
 * `statistics-task.ts` (the SAME formelsamling-exact quartile method
 * HF-MAT-C-19-11's own static exercises already use) rather than
 * reimplementing quartile logic a second time.
 */

const ASK_FOR_VALUES = ["q1", "median", "q3", "min", "max", "kvartilbredde"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type QuartileSetParams = { dataset: number[]; askFor: AskFor };

function expectedValue(params: QuartileSetParams): number {
  const sorted = toSorted(params.dataset);
  const { q1, median, q3 } = computeQuartiles(params.dataset);
  switch (params.askFor) {
    case "q1":
      return q1;
    case "median":
      return median;
    case "q3":
      return q3;
    case "min":
      return sorted[0];
    case "max":
      return sorted[sorted.length - 1];
    case "kvartilbredde":
      return q3 - q1;
  }
}

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): QuartileSetParams {
  // Both odd and even counts, matching this chapter's own manuscript
  // examples directly (19-12 uses 10; 19-13 uses 9) — the "exclude the
  // centre observation when odd" rule is handled generically by both
  // `computeQuartiles` and this file's own independent `referenceCheck`.
  const n = pick(rng, [7, 8, 9, 10, 11] as const);
  const start = randInt(rng, 1, 5);
  const step = randInt(rng, 1, 4);
  const dataset = Array.from({ length: n }, (_, i) => start + i * step);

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

function validateParams(params: QuartileSetParams): string[] {
  const issues: string[] = [];
  if (params.dataset.length < 4) issues.push("dataset must have at least 4 observations");
  for (let i = 1; i < params.dataset.length; i++) {
    if (params.dataset[i] < params.dataset[i - 1]) issues.push("dataset must be sorted in non-decreasing order");
  }
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-19-12": { q1: 3, median: 3, q3: 3, min: 0.2, max: 0.2, kvartilbredde: 0.2 },
  "HF-MAT-C-19-13": { min: 2, q1: 2, median: 2, q3: 2, max: 2, kvartilbredde: 0.2 },
  "HF-MAT-C-19-15": { kvartilbredde: 5, q1: 0.3, q3: 0.3, median: 0.1, min: 0.1, max: 0.1 },
};

const MAX_GENERATION_ATTEMPTS = 20;

export const statisticsQuartilesQuartileSetFamily: ExerciseFamilyDefinition<QuartileSetParams, DecimalField> = {
  familyId: "statistics-quartiles.quartile-set.v1",
  generatorVersion: "statistics-quartiles-quartile-set-v1",
  supportedLessonCodes: ["HF-MAT-C-19-12", "HF-MAT-C-19-13", "HF-MAT-C-19-15"],
  requiredConcepts: ["kvartilsaet", "udvidet-kvartilsaet", "kvartilbredde"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): QuartileSetParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-quartiles.quartile-set.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation: sorts fresh and re-derives the lower/
    // upper half medians inline, not via computeQuartiles itself.
    const sorted = [...params.dataset].sort((a, b) => a - b);
    const n = sorted.length;
    const mid = Math.floor(n / 2);
    const lowerHalf = sorted.slice(0, mid);
    const upperHalf = n % 2 === 0 ? sorted.slice(mid) : sorted.slice(mid + 1);
    const medianOf = (arr: number[]) => (arr.length % 2 === 0 ? (arr[arr.length / 2 - 1] + arr[arr.length / 2]) / 2 : arr[Math.floor(arr.length / 2)]);
    const q1 = medianOf(lowerHalf);
    const q3 = medianOf(upperHalf);
    const median = medianOf(sorted);
    let expected: number;
    if (params.askFor === "q1") expected = q1;
    else if (params.askFor === "q3") expected = q3;
    else if (params.askFor === "median") expected = median;
    else if (params.askFor === "min") expected = sorted[0];
    else if (params.askFor === "max") expected = sorted[n - 1];
    else expected = q3 - q1;
    return verifyByRecomputation(answerKey.expected, expected, 0.01, "statistics-quartiles.quartile-set.v1");
  },

  buildPromptDa(params) {
    const list = params.dataset.join(", ");
    switch (params.askFor) {
      case "q1":
        return `Et sorteret datasæt er: ${list}. Find nedre kvartil (Q1), efter formelsamlingens metode.`;
      case "q3":
        return `Et sorteret datasæt er: ${list}. Find øvre kvartil (Q3), efter formelsamlingens metode.`;
      case "median":
        return `Et sorteret datasæt er: ${list}. Find medianen.`;
      case "min":
        return `Et sorteret datasæt er: ${list}. Hvad er mindsteværdien (min)?`;
      case "max":
        return `Et sorteret datasæt er: ${list}. Hvad er størsteværdien (max)?`;
      case "kvartilbredde":
        return `Et sorteret datasæt er: ${list}. Find kvartilbredden (KB = Q3 − Q1), efter formelsamlingens metode.`;
    }
  },

  buildAnswerKey(params): DecimalField {
    const raw = expectedValue(params);
    return { kind: "decimal", expected: Math.round(raw * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const sorted = toSorted(params.dataset);
    const { q1, median, q3 } = computeQuartiles(params.dataset);
    const n = sorted.length;
    const mid = Math.floor(n / 2);
    const lowerHalf = sorted.slice(0, mid);
    const upperHalf = sorted.slice(mid);
    switch (params.askFor) {
      case "median":
        return `Sorteret: ${sorted.join(", ")}. De to midterste er ${sorted[mid - 1]} og ${sorted[mid]}. Median = (${sorted[mid - 1]}+${sorted[mid]})/2 = ${formatNumberDa(median)}.`;
      case "q1":
        return `Den nederste halvdel er ${lowerHalf.join(", ")}. Q1 er medianen af denne halvdel = ${formatNumberDa(q1)}.`;
      case "q3":
        return `Den øverste halvdel er ${upperHalf.join(", ")}. Q3 er medianen af denne halvdel = ${formatNumberDa(q3)}.`;
      case "min":
        return `Sorteret: ${sorted.join(", ")}. Mindsteværdien (min) er den første: ${sorted[0]}.`;
      case "max":
        return `Sorteret: ${sorted.join(", ")}. Størsteværdien (max) er den sidste: ${sorted[sorted.length - 1]}.`;
      case "kvartilbredde":
        return `Q1 = ${formatNumberDa(q1)}, Q3 = ${formatNumberDa(q3)}. Kvartilbredde (KB) = Q3 − Q1 = ${formatNumberDa(q3)} − ${formatNumberDa(q1)} = ${formatNumberDa(q3 - q1)}.`;
    }
  },

  buildHintsDa(params) {
    if (params.askFor === "q1" || params.askFor === "q3") return ["Find først medianen, del datasættet i en nedre og en øvre halvdel omkring den, og find medianen af den relevante halvdel."];
    if (params.askFor === "kvartilbredde") return ["Kvartilbredde = Q3 − Q1. Find begge kvartiler først."];
    if (params.askFor === "median") return ["Sortér, og tag gennemsnittet af de to midterste observationer (datasættet har et lige antal observationer)."];
    return ["Sortér datasættet, og se på den relevante ende af den sorterede række."];
  },

  boundaryParams() {
    return [
      { dataset: [1, 2, 4, 4, 6, 8, 9, 11, 13, 14], askFor: "q1" }, // manuscript 19-12: Q1=4
      { dataset: [1, 2, 4, 4, 6, 8, 9, 11, 13, 14], askFor: "q3" }, // manuscript 19-12: Q3=11
      { dataset: [1, 2, 4, 4, 6, 8, 9, 11, 13, 14], askFor: "median" }, // manuscript 19-12: m=7
      { dataset: [2, 4, 5, 6, 8, 10, 12, 14, 20], askFor: "q1" }, // manuscript 19-13's own odd-count example: Q1=4,5
      { dataset: [2, 4, 5, 6, 8, 10, 12, 14, 20], askFor: "min" }, // manuscript 19-13: min=2
      { dataset: [2, 4, 5, 6, 8, 10, 12, 14, 20], askFor: "max" }, // manuscript 19-13: max=20
      { dataset: [4, 6, 8, 10, 12, 14], askFor: "kvartilbredde" }, // manuscript 19-15 boundary-style: KB=8
    ];
  },
};
