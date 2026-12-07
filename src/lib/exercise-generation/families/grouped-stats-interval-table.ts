import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * grouped-stats.interval-table.v1 — serves HF-MAT-C-20-03
 * ("Intervalhyppighed"), HF-MAT-C-20-04 ("Intervalfrekvens"),
 * HF-MAT-C-20-05 ("Kumuleret frekvens for grupperede observationer")
 * and HF-MAT-C-20-07 ("Middelværdi for grupperede observationer"). Four
 * closely related lessons built on the SAME underlying step (bin raw
 * observations into equal-width, left-closed/right-open intervals),
 * each asking a different question of the resulting table: a raw count
 * (intervalhyppighed), that count as a share of the total
 * (intervalfrekvens), the running total up to and including an
 * interval's upper bound (kumuleret frekvens), or the weighted mean
 * using each interval's own midpoint as its representative value
 * (middelværdi for grupperede observationer) — same "one shared data
 * shape, several sibling questions" precedent as `statistics-basics.
 * frequency-table.v1` (chapter 19).
 */

const ASK_FOR_VALUES = ["hyppighed", "frekvens", "kumuleret-frekvens", "middelvaerdi"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type IntervalTableParams = { dataset: number[]; boundaries: number[]; targetIndex: number; askFor: AskFor };

function binCounts(dataset: number[], boundaries: number[]): number[] {
  const counts = new Array(boundaries.length - 1).fill(0) as number[];
  for (const v of dataset) {
    for (let i = 0; i < boundaries.length - 1; i++) {
      if (v >= boundaries[i] && v < boundaries[i + 1]) {
        counts[i]++;
        break;
      }
    }
  }
  return counts;
}

function weightedMean(dataset: number[], boundaries: number[]): number {
  const counts = binCounts(dataset, boundaries);
  const total = dataset.length;
  let sumProducts = 0;
  for (let i = 0; i < counts.length; i++) {
    const midpoint = (boundaries[i] + boundaries[i + 1]) / 2;
    sumProducts += midpoint * counts[i];
  }
  return sumProducts / total;
}

function expectedValue(params: IntervalTableParams): number {
  const counts = binCounts(params.dataset, params.boundaries);
  const total = params.dataset.length;
  switch (params.askFor) {
    case "hyppighed":
      return counts[params.targetIndex];
    case "frekvens":
      return (counts[params.targetIndex] / total) * 100;
    case "kumuleret-frekvens": {
      let running = 0;
      for (let i = 0; i <= params.targetIndex; i++) running += counts[i];
      return (running / total) * 100;
    }
    case "middelvaerdi":
      return weightedMean(params.dataset, params.boundaries);
  }
}

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): IntervalTableParams {
  const start = randInt(rng, 0, 10);
  const width = randInt(rng, 8, 12);
  const intervalCount = randInt(rng, 3, 4);
  const boundaries = Array.from({ length: intervalCount + 1 }, (_, i) => start + i * width);
  const n = randInt(rng, 12, 24);
  const dataset = Array.from({ length: n }, () => {
    const v = randInt(rng, start, boundaries[intervalCount] - 1);
    return v;
  });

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
  const targetIndex = randInt(rng, 0, intervalCount - 1);
  return { dataset, boundaries, targetIndex, askFor };
}

function validateParams(params: IntervalTableParams): string[] {
  const issues: string[] = [];
  if (params.dataset.length < 10) issues.push("dataset must have at least 10 observations");
  for (let i = 1; i < params.boundaries.length; i++) {
    if (params.boundaries[i] <= params.boundaries[i - 1]) issues.push("boundaries must be strictly increasing");
  }
  if (!(params.targetIndex >= 0 && params.targetIndex < params.boundaries.length - 1)) issues.push("targetIndex out of range");
  const counts = binCounts(params.dataset, params.boundaries);
  if (counts.some((c) => c === 0)) issues.push("every interval must have at least one observation, for a meaningful table");
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-20-03": { hyppighed: 5, frekvens: 0.3, "kumuleret-frekvens": 0.1, middelvaerdi: 0.1 },
  "HF-MAT-C-20-04": { frekvens: 5, hyppighed: 0.3, "kumuleret-frekvens": 0.3, middelvaerdi: 0.1 },
  "HF-MAT-C-20-05": { "kumuleret-frekvens": 5, hyppighed: 0.3, frekvens: 0.3, middelvaerdi: 0.1 },
  "HF-MAT-C-20-07": { middelvaerdi: 5, hyppighed: 0.1, frekvens: 0.1, "kumuleret-frekvens": 0.1 },
};

const MAX_GENERATION_ATTEMPTS = 30;

export const groupedStatsIntervalTableFamily: ExerciseFamilyDefinition<IntervalTableParams, DecimalField> = {
  familyId: "grouped-stats.interval-table.v1",
  generatorVersion: "grouped-stats-interval-table-v1",
  supportedLessonCodes: ["HF-MAT-C-20-03", "HF-MAT-C-20-04", "HF-MAT-C-20-05", "HF-MAT-C-20-07"],
  requiredConcepts: ["intervalhyppighed", "intervalfrekvens", "kumuleret-frekvens-grupperet", "middelvaerdi-grupperet-via-midtpunkt"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): IntervalTableParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("grouped-stats.interval-table.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation via a fresh binning pass, not a call to
    // this file's own `binCounts`/`weightedMean` helpers.
    const counts = new Array(params.boundaries.length - 1).fill(0) as number[];
    for (const v of params.dataset) {
      for (let i = 0; i < params.boundaries.length - 1; i++) {
        if (v >= params.boundaries[i] && v < params.boundaries[i + 1]) {
          counts[i]++;
          break;
        }
      }
    }
    const total = params.dataset.length;
    let expected: number;
    if (params.askFor === "hyppighed") expected = counts[params.targetIndex];
    else if (params.askFor === "frekvens") expected = (counts[params.targetIndex] / total) * 100;
    else if (params.askFor === "kumuleret-frekvens") {
      let running = 0;
      for (let i = 0; i <= params.targetIndex; i++) running += counts[i];
      expected = (running / total) * 100;
    } else {
      let sumProducts = 0;
      for (let i = 0; i < counts.length; i++) sumProducts += ((params.boundaries[i] + params.boundaries[i + 1]) / 2) * counts[i];
      expected = sumProducts / total;
    }
    // Tolerance absorbs buildAnswerKey's own rounding (1 decimal for
    // frekvens/kumuleret-frekvens, 2 for middelværdi; hyppighed is a
    // whole number) — 0,06 covers the worst case (max rounding gap 0,05
    // at 1 decimal), same fix chapter 19's own frequency-table.v1 needed.
    return verifyByRecomputation(answerKey.expected, expected, 0.06, "grouped-stats.interval-table.v1");
  },

  buildPromptDa(params) {
    const list = params.dataset.join(", ");
    const intervalsText = params.boundaries.slice(0, -1).map((b, i) => `[${b};${params.boundaries[i + 1]}[`).join(", ");
    const targetIntervalText = `[${params.boundaries[params.targetIndex]};${params.boundaries[params.targetIndex + 1]}[`;
    switch (params.askFor) {
      case "hyppighed":
        return `Et datasæt er: ${list}. Det inddeles i intervallerne ${intervalsText}. Find intervalhyppigheden for intervallet ${targetIntervalText}.`;
      case "frekvens":
        return `Et datasæt er: ${list}. Det inddeles i intervallerne ${intervalsText}. Find intervalfrekvensen (i procent) for intervallet ${targetIntervalText}. (afrund til 1 decimal)`;
      case "kumuleret-frekvens":
        return `Et datasæt er: ${list}. Det inddeles i intervallerne ${intervalsText}. Find den kumulerede frekvens (i procent) ved ${params.boundaries[params.targetIndex + 1]}. (afrund til 1 decimal)`;
      case "middelvaerdi":
        return `Et datasæt er: ${list}. Det inddeles i intervallerne ${intervalsText}. Find den tilnærmede middelværdi ved hjælp af intervalmidtpunkterne. (afrund til 2 decimaler)`;
    }
  },

  buildAnswerKey(params): DecimalField {
    const raw = expectedValue(params);
    const decimalPlaces = params.askFor === "hyppighed" ? 0 : params.askFor === "middelvaerdi" ? 2 : 1;
    const rounded = Math.round(raw * 10 ** decimalPlaces) / 10 ** decimalPlaces;
    return { kind: "decimal", expected: rounded, decimalPlaces, absoluteTolerance: decimalPlaces === 0 ? 0 : 0.1 };
  },

  buildExplanationDa(params) {
    const counts = binCounts(params.dataset, params.boundaries);
    const total = params.dataset.length;
    switch (params.askFor) {
      case "hyppighed":
        return `${counts[params.targetIndex]} ${counts[params.targetIndex] === 1 ? "observation ligger" : "observationer ligger"} i intervallet [${params.boundaries[params.targetIndex]};${params.boundaries[params.targetIndex + 1]}[ (venstre grænse med, højre ikke med).`;
      case "frekvens": {
        const raw = (counts[params.targetIndex] / total) * 100;
        return `Intervalhyppigheden er ${counts[params.targetIndex]}. Frekvens = hyppighed/samlet antal = ${counts[params.targetIndex]}/${total} ≈ ${formatNumberDa(Math.round(raw * 10) / 10)}%.`;
      }
      case "kumuleret-frekvens": {
        const runningCounts = counts.slice(0, params.targetIndex + 1);
        const running = runningCounts.reduce((s, c) => s + c, 0);
        const raw = (running / total) * 100;
        return `Lægger vi hyppighederne (${runningCounts.join("+")}) sammen og dividerer med det samlede antal: ${running}/${total} ≈ ${formatNumberDa(Math.round(raw * 10) / 10)}%.`;
      }
      case "middelvaerdi": {
        const midpoints = params.boundaries.slice(0, -1).map((b, i) => (b + params.boundaries[i + 1]) / 2);
        const products = midpoints.map((m, i) => `${formatNumberDa(m)}·${counts[i]}`).join(" + ");
        const sumProducts = midpoints.reduce((s, m, i) => s + m * counts[i], 0);
        const mean = sumProducts / total;
        return `Intervalmidtpunkterne er ${midpoints.map(formatNumberDa).join(", ")}. Gang hvert midtpunkt med sin hyppighed, læg sammen, og dividér med det samlede antal: (${products})/${total} ≈ ${formatNumberDa(Math.round(mean * 100) / 100)}.`;
      }
    }
  },

  buildHintsDa(params) {
    if (params.askFor === "hyppighed") return ["Tæl, hvor mange observationer der ligger i det efterspurgte interval (venstre grænse med, højre grænse ikke med)."];
    if (params.askFor === "frekvens") return ["Find først intervalhyppigheden, og dividér med det samlede antal observationer."];
    if (params.askFor === "kumuleret-frekvens") return ["Læg intervalhyppighederne sammen fra det første interval til og med det efterspurgte, og dividér med det samlede antal."];
    return ["Find intervalmidtpunkterne, gang hvert med sin hyppighed, læg sammen, og dividér med det samlede antal."];
  },

  boundaryParams() {
    return [
      { dataset: [2, 7, 9, 10, 12, 17, 19, 20, 24, 27], boundaries: [0, 10, 20, 30], targetIndex: 0, askFor: "hyppighed" }, // manuscript 20-03: hyppighed=3
      { dataset: [2, 7, 9, 10, 12, 17, 19, 20, 24, 27], boundaries: [0, 10, 20, 30], targetIndex: 1, askFor: "kumuleret-frekvens" }, // manuscript: ≤20 → 70%
      { dataset: [2, 5, 12, 13, 14, 15, 16, 22, 23, 24], boundaries: [0, 10, 20, 30], targetIndex: 0, askFor: "middelvaerdi" }, // manuscript 20-07's own hyppigheder 2,5,3 → mean=16
    ];
  },
};
