import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * similar-triangles.unknown-side.v1 — HF-MAT-C-15-04 ("Beregning af
 * ukendte sidelængder"). Mirrors the manuscript's own two-step method
 * exactly: first find k from a FULLY known corresponding pair
 * (knownPairFrom/knownPairTo), then apply it to a third, partially-known
 * pair — "find-to" multiplies (b1=k·b), "find-from" divides (c=c1/k),
 * the manuscript's own two worked directions.
 */

type FindTo = { template: "find-to"; knownPairFrom: number; knownPairTo: number; thirdFrom: number };
type FindFrom = { template: "find-from"; knownPairFrom: number; knownPairTo: number; thirdTo: number };
export type UnknownSideParams = FindTo | FindFrom;

function scaleFactor(knownPairFrom: number, knownPairTo: number): number {
  return knownPairTo / knownPairFrom;
}

function expectedValue(params: UnknownSideParams): number {
  const k = scaleFactor(params.knownPairFrom, params.knownPairTo);
  return params.template === "find-to" ? params.thirdFrom * k : params.thirdTo / k;
}

function buildCandidate(rng: Rng): UnknownSideParams {
  const knownPairFrom = randInt(rng, 2, 15);
  const knownPairTo = randInt(rng, 2, 30);
  if (rng() < 0.5) return { template: "find-to", knownPairFrom, knownPairTo, thirdFrom: randInt(rng, 2, 30) };
  return { template: "find-from", knownPairFrom, knownPairTo, thirdTo: randInt(rng, 2, 60) };
}

function validateParams(params: UnknownSideParams): string[] {
  const issues: string[] = [];
  if (!(params.knownPairFrom > 0)) issues.push("knownPairFrom must be positive");
  if (!(params.knownPairTo > 0)) issues.push("knownPairTo must be positive");
  if (params.template === "find-to" && !(params.thirdFrom > 0)) issues.push("thirdFrom must be positive");
  if (params.template === "find-from" && !(params.thirdTo > 0)) issues.push("thirdTo must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const similarTrianglesUnknownSideFamily: ExerciseFamilyDefinition<UnknownSideParams, DecimalField> = {
  familyId: "similar-triangles.unknown-side.v1",
  generatorVersion: "similar-triangles-unknown-side-v1",
  supportedLessonCodes: ["HF-MAT-C-15-04"],
  requiredConcepts: ["skalafaktor-anvendt-paa-ukendt-side"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): UnknownSideParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("similar-triangles.unknown-side.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, Math.round(expectedValue(params) * 100) / 100, 0.02, "similar-triangles.unknown-side.v1");
  },

  buildPromptDa(params) {
    const intro = `I to ensvinklede trekanter svarer en side på ${formatNumberDa(params.knownPairFrom)} cm til en side på ${formatNumberDa(params.knownPairTo)} cm.`;
    if (params.template === "find-to") {
      return `${intro} En anden side i den FØRSTE trekant er ${formatNumberDa(params.thirdFrom)} cm. Hvor lang er den tilsvarende side i den ANDEN trekant?`;
    }
    return `${intro} En anden side i den ANDEN trekant er ${formatNumberDa(params.thirdTo)} cm. Hvor lang er den tilsvarende side i den FØRSTE trekant?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(expectedValue(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    // Shows k rounded (clearly marked "≈") for the reader's own sense of
    // its size, but computes the FINAL shown step from the exact
    // knownPairTo/knownPairFrom ratio directly, never from the rounded
    // k — a rounded-then-reused k (e.g. k≈2,67 for the true 8/3) would
    // make the shown arithmetic not actually reproduce the shown answer
    // (35/2,67=13,11, not the true 35/(8/3)=13,13 the answer key holds).
    const kExact = scaleFactor(params.knownPairFrom, params.knownPairTo);
    const kRounded = formatNumberDa(Math.round(kExact * 100) / 100);
    const ratio = `${formatNumberDa(params.knownPairTo)}/${formatNumberDa(params.knownPairFrom)}`;
    const expected = formatNumberDa(Math.round(expectedValue(params) * 100) / 100);
    if (params.template === "find-to") {
      return `k = ${ratio} ≈ ${kRounded}. Den søgte side ligger i trekanten man går TIL: ${formatNumberDa(params.thirdFrom)}·(${ratio}) = ${expected} cm.`;
    }
    return `k = ${ratio} ≈ ${kRounded}. Den søgte side ligger i trekanten man går FRA: ${formatNumberDa(params.thirdTo)}/(${ratio}) = ${expected} cm.`;
  },

  buildHintsDa(params) {
    return [
      "Find først skalafaktoren k fra det par sider, hvor begge mål allerede er kendt.",
      params.template === "find-to" ? "Søger du siden i trekanten du går TIL, skal du GANGE med k." : "Søger du siden i trekanten du går FRA, skal du DIVIDERE med k.",
    ];
  },

  boundaryParams() {
    return [
      { template: "find-to", knownPairFrom: 4, knownPairTo: 10, thirdFrom: 7 }, // manuscript: b1=17,5
      { template: "find-from", knownPairFrom: 1, knownPairTo: 3, thirdTo: 21 }, // manuscript: k=3, c1=21, c=7
      { template: "find-to", knownPairFrom: 5, knownPairTo: 8, thirdFrom: 10 }, // manuscript: k=1,6, answer=16
    ];
  },
};
