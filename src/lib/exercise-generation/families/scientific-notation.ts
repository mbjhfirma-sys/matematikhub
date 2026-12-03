import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * scientific-notation.convert.v1 — HF-MAT-C-03-07 ("Videnskabelig
 * notation"). v1 is scoped to ONE direction only — converting a number
 * ALREADY in scientific notation to ordinary decimal notation — so the
 * answer is always a plain `DecimalField` and the existing
 * `GeneratedNumericExercise` widget needs no changes. The reverse
 * direction (ordinary number → coefficient + exponent) needs a
 * genuinely different two-field interaction and is deliberately left for
 * a later version, documented here rather than silently dropped — the
 * same scope-limitation discipline as `root-meaning.ts`'s perfect-roots-
 * only scope.
 *
 * `coefficient` always has exactly one decimal digit (1.0–9.9), matching
 * most of the manuscript's own worked examples (3,6 · 10^6, 7,2 · 10^(−4));
 * `decimalPlaces` is derived so the grader's tolerance exactly matches the
 * number of digits the true value actually has — never looser, never an
 * artifact of floating-point noise.
 */

export type ScientificNotationParams = { coefficient: number; exponent: number };

function buildCandidate(rng: Rng): ScientificNotationParams {
  const coefficient = randInt(rng, 10, 99) / 10;
  const exponent = pick(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]);
  return { coefficient, exponent };
}

function computeValue(params: ScientificNotationParams): number {
  return params.coefficient * Math.pow(10, params.exponent);
}

function decimalPlacesFor(params: ScientificNotationParams): number {
  return Math.max(0, 1 - params.exponent);
}

function validateParams(params: ScientificNotationParams): string[] {
  const issues: string[] = [];
  if (params.coefficient < 1 || params.coefficient >= 10) issues.push("coefficient must satisfy 1 <= coefficient < 10");
  if (params.exponent === 0) issues.push("exponent 0 is a trivial exercise");
  if (Math.abs(params.exponent) > 6) issues.push("exponent magnitude too large for a reasonable exercise");
  return issues;
}

function formatCoefficient(coefficient: number): string {
  return coefficient.toFixed(1).replace(".", ",");
}

const MAX_GENERATION_ATTEMPTS = 20;

export const scientificNotationConvertFamily: ExerciseFamilyDefinition<ScientificNotationParams, DecimalField> = {
  familyId: "scientific-notation.convert.v1",
  generatorVersion: "scientific-notation-v1",
  supportedLessonCodes: ["HF-MAT-C-03-07"],
  requiredConcepts: ["videnskabelig-notation", "tierpotenser"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ScientificNotationParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("scientific-notation.convert.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.coefficient}*10^{${params.exponent}}`, answerKey.expected, Math.abs(answerKey.expected) * 1e-9 + 1e-9);
  },

  buildPromptDa(params) {
    const exponentText = params.exponent < 0 ? `(${params.exponent})` : `${params.exponent}`;
    return `Skriv tallet ${formatCoefficient(params.coefficient)} · 10^${exponentText} som et almindeligt decimaltal.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeValue(params), decimalPlaces: decimalPlacesFor(params), absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    // toFixed(decimalPlacesFor(...)), not a bare template interpolation —
    // the raw value can be as small as 1e-6, where JS's default number
    // stringification switches to exponential notation ("1e-6"), which
    // would be an even worse leak than a dot instead of a comma.
    const value = computeValue(params).toFixed(decimalPlacesFor(params)).replace(".", ",");
    const direction = params.exponent > 0 ? "til højre" : "til venstre";
    // Danish singular/plural agreement: "1 plads", never "1 pladser" —
    // confirmed reproducible whenever |exponent| = 1 (a real, reachable
    // case, not just |exponent| >= 2).
    const placesWord = Math.abs(params.exponent) === 1 ? "plads" : "pladser";
    return `Eksponenten ${params.exponent} fortæller, at kommaet skal flyttes ${Math.abs(params.exponent)} ${placesWord} ${direction}: ${formatCoefficient(params.coefficient)} · 10^${params.exponent} = ${value}.`;
  },

  buildHintsDa(params) {
    return params.exponent > 0
      ? ["En positiv eksponent betyder et stort tal — flyt kommaet til højre, og tilføj nuller hvor der ikke er flere cifre."]
      : ["En negativ eksponent betyder et lille tal — flyt kommaet til venstre, og tilføj nuller hvor der ikke er flere cifre."];
  },
};
