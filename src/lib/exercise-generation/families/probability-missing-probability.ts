import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.missing-probability.v1 — serves HF-MAT-C-22-07 ("Beregning
 * af en manglende sandsynlighed"): given all but one outcome's probability
 * in a table, find the missing one from the rule that all probabilities
 * sum to 1 (or 100%). Known probabilities are generated as whole percents
 * in steps of 5 (matching the manuscript's own 45/25/?, 15/20/35/? and
 * 60/20/? examples), presented either as decimals or as percents per
 * instance, mirroring the manuscript's explicit "don't mix units" point.
 */

export type MissingProbabilityParams = {
  asPercent: boolean;
  knownPercents: number[];
  outcomeNames: string[];
};

const OUTCOME_NAME_SETS: string[][] = [
  ["rød", "blå", "grøn"],
  ["rød", "blå", "grøn", "gul"],
  ["A", "B", "C"],
  ["A", "B", "C", "D"],
];

function buildCandidate(rng: Rng): MissingProbabilityParams {
  const outcomeNames = OUTCOME_NAME_SETS[randInt(rng, 0, OUTCOME_NAME_SETS.length - 1)];
  const knownCount = outcomeNames.length - 1;
  const knownPercents: number[] = [];
  for (let i = 0; i < knownCount; i++) knownPercents.push(randInt(rng, 1, 8) * 5); // multiples of 5, each in [5,40] — keeps the sum comfortably under 100 even with 3 known values
  return { asPercent: randInt(rng, 0, 1) === 1, knownPercents, outcomeNames };
}

function validateParams(params: MissingProbabilityParams): string[] {
  const issues: string[] = [];
  if (params.knownPercents.length !== params.outcomeNames.length - 1) issues.push("knownPercents must have one fewer entry than outcomeNames");
  if (params.knownPercents.some((p) => !Number.isInteger(p) || p <= 0 || p % 5 !== 0)) issues.push("every known percent must be a positive multiple of 5");
  const sum = params.knownPercents.reduce((s, p) => s + p, 0);
  if (sum >= 100 || sum <= 0) issues.push("known percents must sum to strictly between 0 and 100, leaving a valid missing probability");
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Percent-unit complement (100 minus the sum of known PERCENTS) — a
 * genuinely different unit system from `buildAnswerKey`'s own decimal-unit
 * arithmetic (1 minus the sum of known DECIMALS) — used only as this
 * family's reference-check oracle. Converted to whichever unit
 * `buildAnswerKey` itself reports (percent or decimal), to compare like
 * with like. */
function percentUnitComplement(params: MissingProbabilityParams): number {
  const sumPercent = params.knownPercents.reduce((s, p) => s + p, 0);
  const missingPercent = 100 - sumPercent;
  return roundTo2(params.asPercent ? missingPercent : missingPercent / 100);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityMissingProbabilityFamily: ExerciseFamilyDefinition<MissingProbabilityParams, DecimalField> = {
  familyId: "probability.missing-probability.v1",
  generatorVersion: "probability-missing-probability-v1",
  supportedLessonCodes: ["HF-MAT-C-22-07"],
  requiredConcepts: ["sandsynligheder-summerer-til-en", "manglende-sandsynlighed"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): MissingProbabilityParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.missing-probability.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, percentUnitComplement(params), params.asPercent ? 0.5 : 0.005, "probability.missing-probability.v1");
  },

  buildPromptDa(params) {
    const missingName = params.outcomeNames[params.outcomeNames.length - 1];
    const knownNames = params.outcomeNames.slice(0, -1);
    if (params.asPercent) {
      const list = knownNames.map((name, i) => `${name}: ${params.knownPercents[i]}%`).join(", ");
      return `En sandsynlighedstabel har udfaldene ${params.outcomeNames.join(", ")}. Du kender: ${list}. Find sandsynligheden for ${missingName}, angivet i procent.`;
    }
    const list = knownNames.map((name, i) => `${name}: ${formatNumberDa(params.knownPercents[i] / 100)}`).join(", ");
    return `En sandsynlighedstabel har udfaldene ${params.outcomeNames.join(", ")}. Du kender: ${list}. Find sandsynligheden for ${missingName}, angivet som decimaltal.`;
  },

  buildAnswerKey(params): DecimalField {
    const sumDecimal = params.knownPercents.reduce((s, p) => s + p / 100, 0);
    const missingDecimal = roundTo2(1 - sumDecimal);
    const expected = params.asPercent ? missingDecimal * 100 : missingDecimal;
    return { kind: "decimal", expected: roundTo2(expected), decimalPlaces: params.asPercent ? 0 : 2, absoluteTolerance: params.asPercent ? 0.5 : 0.005 };
  },

  buildExplanationDa(params) {
    const missingName = params.outcomeNames[params.outcomeNames.length - 1];
    const sumPercent = params.knownPercents.reduce((s, p) => s + p, 0);
    const missingPercent = 100 - sumPercent;
    if (params.asPercent) {
      return `Alle sandsynlighederne skal tilsammen give 100%. ${params.knownPercents.join("% + ")}% = ${sumPercent}%. Den manglende sandsynlighed for ${missingName} er 100% − ${sumPercent}% = ${missingPercent}%.`;
    }
    return `Alle sandsynlighederne skal tilsammen give 1. ${params.knownPercents.map((p) => formatNumberDa(p / 100)).join(" + ")} = ${formatNumberDa(sumPercent / 100)}. Den manglende sandsynlighed for ${missingName} er 1 − ${formatNumberDa(sumPercent / 100)} = ${formatNumberDa(missingPercent / 100)}.`;
  },

  buildHintsDa(params) {
    return [params.asPercent ? "Læg de kendte procenter sammen, og træk summen fra 100%." : "Læg de kendte sandsynligheder sammen, og træk summen fra 1."];
  },

  boundaryParams() {
    return [
      { asPercent: false, knownPercents: [45, 25], outcomeNames: ["rød", "blå", "grøn"] }, // manuscript: 0.45+0.25+p=1 -> p=0.30
      { asPercent: true, knownPercents: [15, 20, 35], outcomeNames: ["A", "B", "C", "D"] }, // manuscript: 15%+20%+35%+p=100% -> p=30%
      { asPercent: false, knownPercents: [60, 20], outcomeNames: ["A", "B", "C"] }, // manuscript's own "prøv selv": 0.6+0.2+p=1 -> p=0.2
    ];
  },
};
