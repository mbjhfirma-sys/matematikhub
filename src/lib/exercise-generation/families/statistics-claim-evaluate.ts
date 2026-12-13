import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * statistics-claim-evaluate.v1 — HF-MAT-C-20-16 ("Undersøgelse af
 * statistiske påstande"). The capstone family Phase 2 §4 identified: ONE
 * shared grouped dataset, rendered as BOTH a histogram and a sumkurve
 * (same two `StatisticalChartBoard` kinds other chapter-20 families
 * already use), with a true/false claim to evaluate against it. Three
 * claim types, matching the manuscript's own three reasoning patterns:
 * "largest share is in interval X" (read off the histogram), "Y% lies up
 * to value X" (read off the sumkurve), and the manuscript's own named
 * misconception — "the mean equals the median" — which the student must
 * reject by actually computing the interval-midpoint weighted mean, not
 * by assuming the median's value also describes the mean.
 */

const CLAIM_TYPES = ["stoerste-andel-i-interval", "kumuleret-til-vaerdi", "gennemsnit-lig-median"] as const;
type ClaimType = (typeof CLAIM_TYPES)[number];

export type StatisticalClaimParams =
  | { claimType: "stoerste-andel-i-interval"; boundaries: number[]; frequenciesPercent: number[]; claimIntervalIndex: number }
  | { claimType: "kumuleret-til-vaerdi"; boundaries: number[]; frequenciesPercent: number[]; claimBoundaryIndex: number; claimPercent: number }
  | { claimType: "gennemsnit-lig-median"; boundaries: number[]; frequenciesPercent: number[]; claimedValue: number };

function buildSharedDataset(rng: Rng): { boundaries: number[]; frequenciesPercent: number[] } {
  const start = randInt(rng, 0, 10);
  const width = randInt(rng, 8, 12);
  const intervalCount = randInt(rng, 3, 4);
  const boundaries = Array.from({ length: intervalCount + 1 }, (_, i) => start + i * width);
  const raw = Array.from({ length: intervalCount }, () => randInt(rng, 5, 35));
  const total = raw.reduce((s, v) => s + v, 0);
  const frequenciesPercent = raw.map((v) => Math.round((v / total) * 100));
  const diff = 100 - frequenciesPercent.reduce((s, v) => s + v, 0);
  frequenciesPercent[0] += diff;
  return { boundaries, frequenciesPercent };
}

function weightedMean(boundaries: number[], frequenciesPercent: number[]): number {
  let mean = 0;
  for (let i = 0; i < frequenciesPercent.length; i++) {
    const midpoint = (boundaries[i] + boundaries[i + 1]) / 2;
    mean += midpoint * (frequenciesPercent[i] / 100);
  }
  return mean;
}

/**
 * The "gennemsnit-lig-median" claim's truth is defined as "the mean,
 * ROUNDED to the nearest whole number, equals claimedValue" — the same
 * rounding `claimedValue` itself was generated with (`Math.round`). A
 * prior version compared with `Math.abs(mean - claimedValue) < 0.5`,
 * which disagrees with `Math.round` at an exact .5 tie (`Math.round`
 * rounds .5 up; `< 0.5` is false at the tie) — this single helper is now
 * the one place that truth is computed, so generation and grading can
 * never drift apart again.
 */
function meanRoundsTo(boundaries: number[], frequenciesPercent: number[], claimedValue: number): boolean {
  return Math.round(weightedMean(boundaries, frequenciesPercent)) === claimedValue;
}

function interpolatedMedian(boundaries: number[], frequenciesPercent: number[]): number {
  let cumulative = 0;
  for (let i = 0; i < frequenciesPercent.length; i++) {
    const y1 = cumulative;
    const y2 = cumulative + frequenciesPercent[i];
    if (50 >= y1 && 50 <= y2) {
      const x1 = boundaries[i];
      const x2 = boundaries[i + 1];
      return x1 + ((50 - y1) / (y2 - y1)) * (x2 - x1);
    }
    cumulative = y2;
  }
  return boundaries[boundaries.length - 1];
}

function buildCandidate(rng: Rng, claimType: ClaimType): StatisticalClaimParams {
  const { boundaries, frequenciesPercent } = buildSharedDataset(rng);
  const intervalCount = frequenciesPercent.length;

  if (claimType === "stoerste-andel-i-interval") {
    let maxIndex = 0;
    for (let j = 1; j < intervalCount; j++) if (frequenciesPercent[j] > frequenciesPercent[maxIndex]) maxIndex = j;
    const claimIntervalIndex = rng() < 0.5 ? maxIndex : pick(rng, [...Array(intervalCount).keys()].filter((j) => j !== maxIndex));
    return { claimType, boundaries, frequenciesPercent, claimIntervalIndex };
  }

  if (claimType === "kumuleret-til-vaerdi") {
    const claimBoundaryIndex = randInt(rng, 1, intervalCount - 1);
    let actualCumulative = 0;
    for (let j = 0; j < claimBoundaryIndex; j++) actualCumulative += frequenciesPercent[j];
    const claimPercent = rng() < 0.5 ? actualCumulative : actualCumulative + pick(rng, [-20, -15, 15, 20]);
    return { claimType, boundaries, frequenciesPercent, claimBoundaryIndex, claimPercent };
  }

  // "gennemsnit-lig-median": true case states the real (rounded) mean;
  // false case states the real (rounded) median instead — the exact
  // mean-vs-median mix-up the manuscript's own worked example names.
  const mean = weightedMean(boundaries, frequenciesPercent);
  const median = interpolatedMedian(boundaries, frequenciesPercent);
  const claimedValue = rng() < 0.5 ? Math.round(mean) : Math.round(median);
  return { claimType, boundaries, frequenciesPercent, claimedValue };
}

function validateParams(params: StatisticalClaimParams): string[] {
  const issues: string[] = [];
  const { boundaries, frequenciesPercent } = params;
  if (frequenciesPercent.length !== boundaries.length - 1) issues.push("frequenciesPercent must have one entry per interval");
  if (Math.abs(frequenciesPercent.reduce((s, v) => s + v, 0) - 100) > 1e-6) issues.push("frequenciesPercent must sum to 100");
  if (frequenciesPercent.some((f) => f <= 0)) issues.push("every frequency must be positive");
  if (params.claimType === "stoerste-andel-i-interval") {
    const sorted = [...frequenciesPercent].sort((a, b) => b - a);
    if (sorted[0] === sorted[1]) issues.push("the maximum frequency must be unique for an unambiguous claim");
    if (!(params.claimIntervalIndex >= 0 && params.claimIntervalIndex < frequenciesPercent.length)) issues.push("claimIntervalIndex out of range");
  }
  if (params.claimType === "kumuleret-til-vaerdi") {
    if (!(params.claimBoundaryIndex >= 1 && params.claimBoundaryIndex < boundaries.length - 1)) issues.push("claimBoundaryIndex must be strictly inside the boundary range");
    if (!(params.claimPercent >= 0 && params.claimPercent <= 100)) issues.push("claimPercent must be between 0 and 100");
  }
  if (params.claimType === "gennemsnit-lig-median" && !Number.isFinite(params.claimedValue)) issues.push("claimedValue must be finite");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 30;

export const statisticsClaimEvaluateFamily: ExerciseFamilyDefinition<StatisticalClaimParams, CategoricalField> = {
  familyId: "statistics-claim-evaluate.v1",
  generatorVersion: "statistics-claim-evaluate-v1",
  supportedLessonCodes: ["HF-MAT-C-20-16"],
  requiredConcepts: ["histogram-aflaesning", "sumkurve-aflaesning", "median-vs-middelvaerdi-for-grupperede-data"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): StatisticalClaimParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const claimType = pick(rng, CLAIM_TYPES);
      const candidate = buildCandidate(rng, claimType);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-claim-evaluate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    let expected: "sandt" | "falsk";
    if (params.claimType === "stoerste-andel-i-interval") {
      let maxIndex = 0;
      for (let j = 1; j < params.frequenciesPercent.length; j++) if (params.frequenciesPercent[j] > params.frequenciesPercent[maxIndex]) maxIndex = j;
      expected = params.claimIntervalIndex === maxIndex ? "sandt" : "falsk";
    } else if (params.claimType === "kumuleret-til-vaerdi") {
      let cumulative = 0;
      for (let j = 0; j < params.claimBoundaryIndex; j++) cumulative += params.frequenciesPercent[j];
      expected = cumulative === params.claimPercent ? "sandt" : "falsk";
    } else {
      expected = meanRoundsTo(params.boundaries, params.frequenciesPercent, params.claimedValue) ? "sandt" : "falsk";
    }
    const claimed = answerKey.accepted[0];
    if (claimed !== expected) {
      return { ok: false, detail: `claim-evaluate: claimType="${params.claimType}" independently evaluates to "${expected}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    if (params.claimType === "stoerste-andel-i-interval") {
      const a = params.boundaries[params.claimIntervalIndex];
      const b = params.boundaries[params.claimIntervalIndex + 1];
      return `Histogrammet og sumkurven nedenfor viser samme datasæt. Påstand: "Den største andel af observationerne ligger i intervallet [${a};${b}[." Er påstanden sand eller falsk?`;
    }
    if (params.claimType === "kumuleret-til-vaerdi") {
      const value = params.boundaries[params.claimBoundaryIndex];
      return `Histogrammet og sumkurven nedenfor viser samme datasæt. Påstand: "Præcis ${params.claimPercent}% af observationerne har en værdi på højst ${value}." Er påstanden sand eller falsk?`;
    }
    return `Histogrammet og sumkurven nedenfor viser samme datasæt. Påstand: "Middelværdien (gennemsnittet), afrundet til nærmeste hele tal, er ${params.claimedValue}." Er påstanden sand eller falsk?`;
  },

  buildAnswerKey(params): CategoricalField {
    let truth: "sandt" | "falsk";
    if (params.claimType === "stoerste-andel-i-interval") {
      let maxIndex = 0;
      for (let j = 1; j < params.frequenciesPercent.length; j++) if (params.frequenciesPercent[j] > params.frequenciesPercent[maxIndex]) maxIndex = j;
      truth = params.claimIntervalIndex === maxIndex ? "sandt" : "falsk";
    } else if (params.claimType === "kumuleret-til-vaerdi") {
      let cumulative = 0;
      for (let j = 0; j < params.claimBoundaryIndex; j++) cumulative += params.frequenciesPercent[j];
      truth = cumulative === params.claimPercent ? "sandt" : "falsk";
    } else {
      truth = meanRoundsTo(params.boundaries, params.frequenciesPercent, params.claimedValue) ? "sandt" : "falsk";
    }
    return { kind: "categorical", accepted: [truth], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    if (params.claimType === "stoerste-andel-i-interval") {
      let maxIndex = 0;
      for (let j = 1; j < params.frequenciesPercent.length; j++) if (params.frequenciesPercent[j] > params.frequenciesPercent[maxIndex]) maxIndex = j;
      const a = params.boundaries[maxIndex];
      const b = params.boundaries[maxIndex + 1];
      return `Sammenlign histogrammets blokhøjder: den højeste er intervallet [${a};${b}[ med ${params.frequenciesPercent[maxIndex]}%. Påstanden er ${params.claimIntervalIndex === maxIndex ? "derfor sand" : "derfor falsk"}.`;
    }
    if (params.claimType === "kumuleret-til-vaerdi") {
      let cumulative = 0;
      for (let j = 0; j < params.claimBoundaryIndex; j++) cumulative += params.frequenciesPercent[j];
      const value = params.boundaries[params.claimBoundaryIndex];
      return `Aflæs sumkurven ved værdien ${value}: den kumulerede andel er i virkeligheden ${cumulative}%. Påstanden er ${cumulative === params.claimPercent ? "derfor sand" : "derfor falsk"}.`;
    }
    const mean = weightedMean(params.boundaries, params.frequenciesPercent);
    const median = interpolatedMedian(params.boundaries, params.frequenciesPercent);
    const meanR = (Math.round(mean * 10) / 10).toString().replace(".", ",");
    const medianR = (Math.round(median * 10) / 10).toString().replace(".", ",");
    const isTrue = meanRoundsTo(params.boundaries, params.frequenciesPercent, params.claimedValue);
    const comparisonNote =
      Math.round(mean) === Math.round(median)
        ? "I dette tilfælde er det afrundede gennemsnit og den afrundede median faktisk ens — det kan ske, men de to mål beregnes forskelligt og er generelt ikke ens."
        : "De to mål beregnes forskelligt (middelværdien vejer efter intervalmidtpunkter, medianen findes ved 50%-fraktilen) og giver her forskellige resultater.";
    return `Middelværdien beregnes ved at gange hvert intervals midtpunkt med dets andel og lægge sammen: middelværdi ≈ ${meanR}, afrundet til ${Math.round(mean)}. Medianen (aflæst som 50%-fraktilen på sumkurven) er ≈ ${medianR}. ${comparisonNote} Påstanden er ${isTrue ? "derfor sand" : "derfor falsk"}.`;
  },

  buildHintsDa(params) {
    if (params.claimType === "stoerste-andel-i-interval") return ["Find den HØJESTE blok i histogrammet — det er den, der dækker den største andel."];
    if (params.claimType === "kumuleret-til-vaerdi") return ["Find værdien på den vandrette akse i sumkurven, og læs den kumulerede procent af på den lodrette akse ud for den."];
    return ["Beregn middelværdien ved at bruge hvert intervals MIDTPUNKT, ganget med dets andel — antag ikke, at medianens værdi også gælder for middelværdien, de beregnes forskelligt."];
  },

  boundaryParams() {
    return [
      { claimType: "stoerste-andel-i-interval", boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [10, 40, 30, 20], claimIntervalIndex: 1 }, // manuscript: true
      { claimType: "gennemsnit-lig-median", boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [10, 40, 30, 20], claimedValue: 20 }, // manuscript's own "20, fordi medianen er 20" misconception: false (real mean is 21)
    ];
  },
};
