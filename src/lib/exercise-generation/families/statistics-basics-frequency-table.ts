import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * statistics-basics.frequency-table.v1 — serves HF-MAT-C-19-03
 * ("Hyppighed"), HF-MAT-C-19-04 ("Frekvens"), HF-MAT-C-19-05
 * ("Kumuleret frekvens"), and HF-MAT-C-19-08 ("Middelværdi ud fra en
 * hyppighedstabel"). Four closely related lessons built on the SAME
 * underlying data shape — a frequency table (distinct values with
 * increasing-frequency counts) — each asking a different question of
 * it: a raw count (hyppighed), that count as a share of the total
 * (frekvens), the running total up to and including a value (kumuleret
 * frekvens), or the weighted mean across the whole table (19-08's own
 * "gang hver værdi med dens hyppighed, læg sammen, dividér med summen
 * af hyppighederne").
 */

const ASK_FOR_VALUES = ["hyppighed", "frekvens", "kumuleret-frekvens", "middelvaerdi"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type FrequencyTableParams = { values: number[]; frequencies: number[]; targetIndex: number; askFor: AskFor };

function totalCount(params: FrequencyTableParams): number {
  return params.frequencies.reduce((s, f) => s + f, 0);
}

function cumulativeFrequencyPercent(params: FrequencyTableParams): number {
  const total = totalCount(params);
  const cumulativeCount = params.frequencies.slice(0, params.targetIndex + 1).reduce((s, f) => s + f, 0);
  return (cumulativeCount / total) * 100;
}

function weightedMean(params: FrequencyTableParams): number {
  const total = totalCount(params);
  const sumProducts = params.values.reduce((s, v, i) => s + v * params.frequencies[i], 0);
  return sumProducts / total;
}

function expectedValue(params: FrequencyTableParams): number {
  switch (params.askFor) {
    case "hyppighed":
      return params.frequencies[params.targetIndex];
    case "frekvens":
      return (params.frequencies[params.targetIndex] / totalCount(params)) * 100;
    case "kumuleret-frekvens":
      return cumulativeFrequencyPercent(params);
    case "middelvaerdi":
      return weightedMean(params);
  }
}

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): FrequencyTableParams {
  const distinctCount = randInt(rng, 3, 5);
  const startValue = randInt(rng, 0, 3);
  const values = Array.from({ length: distinctCount }, (_, i) => startValue + i);
  const frequencies = Array.from({ length: distinctCount }, () => randInt(rng, 1, 9));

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
  const targetIndex = randInt(rng, 0, distinctCount - 1);
  return { values, frequencies, targetIndex, askFor };
}

function validateParams(params: FrequencyTableParams): string[] {
  const issues: string[] = [];
  if (params.values.length < 3) issues.push("at least 3 distinct values required");
  if (params.values.length !== params.frequencies.length) issues.push("values and frequencies must be the same length");
  if (!params.frequencies.every((f) => f > 0)) issues.push("every frequency must be positive");
  if (!(params.targetIndex >= 0 && params.targetIndex < params.values.length)) issues.push("targetIndex out of range");
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-19-03": { hyppighed: 5, frekvens: 0.3, "kumuleret-frekvens": 0.1, middelvaerdi: 0.1 },
  "HF-MAT-C-19-04": { frekvens: 5, hyppighed: 0.3, "kumuleret-frekvens": 0.3, middelvaerdi: 0.1 },
  "HF-MAT-C-19-05": { "kumuleret-frekvens": 5, hyppighed: 0.3, frekvens: 0.3, middelvaerdi: 0.1 },
  "HF-MAT-C-19-08": { middelvaerdi: 5, hyppighed: 0.1, frekvens: 0.1, "kumuleret-frekvens": 0.1 },
};

const MAX_GENERATION_ATTEMPTS = 20;

export const statisticsBasicsFrequencyTableFamily: ExerciseFamilyDefinition<FrequencyTableParams, DecimalField> = {
  familyId: "statistics-basics.frequency-table.v1",
  generatorVersion: "statistics-basics-frequency-table-v1",
  supportedLessonCodes: ["HF-MAT-C-19-03", "HF-MAT-C-19-04", "HF-MAT-C-19-05", "HF-MAT-C-19-08"],
  requiredConcepts: ["hyppighed", "frekvens", "kumuleret-frekvens", "middelvaerdi-fra-hyppighedstabel"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): FrequencyTableParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("statistics-basics.frequency-table.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation via a fresh loop over {values,
    // frequencies} pairs, not a call to this file's own helpers.
    const total = params.frequencies.reduce((s, f) => s + f, 0);
    let expected: number;
    if (params.askFor === "hyppighed") expected = params.frequencies[params.targetIndex];
    else if (params.askFor === "frekvens") expected = (params.frequencies[params.targetIndex] / total) * 100;
    else if (params.askFor === "kumuleret-frekvens") {
      let running = 0;
      for (let i = 0; i <= params.targetIndex; i++) running += params.frequencies[i];
      expected = (running / total) * 100;
    } else {
      let sumProducts = 0;
      for (let i = 0; i < params.values.length; i++) sumProducts += params.values[i] * params.frequencies[i];
      expected = sumProducts / total;
    }
    // Tolerance must absorb buildAnswerKey's own rounding — frekvens/
    // kumuleret-frekvens round to 1 decimal (max rounding gap 0.05), so
    // 0.02 (this family's first attempt) failed on real, correct
    // answers; 0.06 is the same "absolute tolerance ≥ max rounding gap"
    // fix applied throughout this session.
    return verifyByRecomputation(answerKey.expected, expected, 0.06, "statistics-basics.frequency-table.v1");
  },

  buildPromptDa(params) {
    const tableRows = params.values.map((v, i) => `${v}: ${params.frequencies[i]}`).join("; ");
    const target = params.values[params.targetIndex];
    switch (params.askFor) {
      case "hyppighed":
        return `En hyppighedstabel viser (værdi: hyppighed): ${tableRows}. Hvad er hyppigheden af værdien ${target}?`;
      case "frekvens":
        return `En hyppighedstabel viser (værdi: hyppighed): ${tableRows}. Hvad er frekvensen af værdien ${target}, angivet i procent? (afrund til 1 decimal)`;
      case "kumuleret-frekvens":
        return `En hyppighedstabel viser (værdi: hyppighed): ${tableRows}. Hvor stor en andel (i procent) har højst værdien ${target}? (afrund til 1 decimal)`;
      case "middelvaerdi":
        return `En hyppighedstabel viser (værdi: hyppighed): ${tableRows}. Find middelværdien. (afrund til 2 decimaler)`;
    }
  },

  buildAnswerKey(params): DecimalField {
    const raw = expectedValue(params);
    const decimalPlaces = params.askFor === "hyppighed" ? 0 : params.askFor === "middelvaerdi" ? 2 : 1;
    const rounded = Math.round(raw * 10 ** decimalPlaces) / 10 ** decimalPlaces;
    return { kind: "decimal", expected: rounded, decimalPlaces, absoluteTolerance: decimalPlaces === 0 ? 0 : 0.1 };
  },

  buildExplanationDa(params) {
    const total = totalCount(params);
    const target = params.values[params.targetIndex];
    switch (params.askFor) {
      case "hyppighed":
        return `Hyppigheden af værdien ${target} er, hvor mange gange den forekommer: ${params.frequencies[params.targetIndex]}.`;
      case "frekvens": {
        const freqPercent = (params.frequencies[params.targetIndex] / total) * 100;
        const rounded = Math.round(freqPercent * 10) / 10;
        const sign = Math.abs(freqPercent - rounded) < 1e-9 ? "=" : "≈";
        return `Frekvens = hyppighed / samlet antal = ${params.frequencies[params.targetIndex]}/${total} ${sign} ${formatNumberDa(rounded)}%.`;
      }
      case "kumuleret-frekvens": {
        const cum = cumulativeFrequencyPercent(params);
        const roundedCum = Math.round(cum * 10) / 10;
        const sign = Math.abs(cum - roundedCum) < 1e-9 ? "=" : "≈";
        const runningSum = params.frequencies.slice(0, params.targetIndex + 1).join("+");
        return `Kumuleret frekvens ved ${target} = summen af hyppighederne til og med ${target}, divideret med det samlede antal: (${runningSum})/${total} ${sign} ${formatNumberDa(roundedCum)}%.`;
      }
      case "middelvaerdi": {
        const products = params.values.map((v, i) => `${v}·${params.frequencies[i]}`).join(" + ");
        const sumProducts = params.values.reduce((s, v, i) => s + v * params.frequencies[i], 0);
        const mean = sumProducts / total;
        const roundedMean = Math.round(mean * 100) / 100;
        const sign = Math.abs(mean - roundedMean) < 1e-9 ? "=" : "≈";
        return `Gang hver værdi med sin hyppighed, læg sammen, og dividér med det samlede antal: (${products}) / ${total} = ${sumProducts}/${total} ${sign} ${formatNumberDa(roundedMean)}.`;
      }
    }
  },

  buildHintsDa(params) {
    switch (params.askFor) {
      case "hyppighed":
        return ["Hyppigheden er simpelthen tallet i hyppighedskolonnen ud for den søgte værdi."];
      case "frekvens":
        return ["Frekvens = hyppighed divideret med det samlede antal observationer (summen af alle hyppigheder). Gang med 100 for procent."];
      case "kumuleret-frekvens":
        return ["Læg hyppighederne sammen fra den mindste værdi til og med den søgte værdi, og dividér med det samlede antal."];
      case "middelvaerdi":
        return ["Gang hver værdi med sin egen hyppighed, læg produkterne sammen, og dividér med summen af hyppighederne."];
    }
  },

  boundaryParams() {
    return [
      { values: [0, 1, 2, 3], frequencies: [2, 4, 3, 1], targetIndex: 0, askFor: "hyppighed" }, // manuscript 19-03: hyppighed(0)=2
      { values: [0, 3, 5], frequencies: [5, 8, 7], targetIndex: 0, askFor: "frekvens" }, // manuscript 19-04: frekvens(0 dage)=25%
      { values: [0, 1, 2, 3], frequencies: [1, 3, 4, 2], targetIndex: 1, askFor: "kumuleret-frekvens" }, // manuscript 19-05: ≤1 film = 40%
      { values: [0, 1, 2, 3], frequencies: [1, 3, 4, 2], targetIndex: 3, askFor: "middelvaerdi" }, // manuscript 19-08: mean=1,7
    ];
  },
};
