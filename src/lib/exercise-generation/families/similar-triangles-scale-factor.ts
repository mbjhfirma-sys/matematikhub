import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * similar-triangles.scale-factor.v1 — HF-MAT-C-15-03 ("Skalafaktor").
 * k = valueTo / valueFrom — the manuscript's own formula, with the
 * "which direction" care it explicitly drills (10/4=2,5 one way,
 * 4/10=0,4 the other).
 */

export type ScaleFactorParams = { valueFrom: number; valueTo: number };

function scaleFactor(params: ScaleFactorParams): number {
  return params.valueTo / params.valueFrom;
}

function buildCandidate(rng: Rng): ScaleFactorParams {
  return { valueFrom: randInt(rng, 2, 20), valueTo: randInt(rng, 2, 40) };
}

function validateParams(params: ScaleFactorParams): string[] {
  const issues: string[] = [];
  if (!(params.valueFrom > 0)) issues.push("valueFrom must be positive");
  if (!(params.valueTo > 0)) issues.push("valueTo must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const similarTrianglesScaleFactorFamily: ExerciseFamilyDefinition<ScaleFactorParams, DecimalField> = {
  familyId: "similar-triangles.scale-factor.v1",
  generatorVersion: "similar-triangles-scale-factor-v1",
  supportedLessonCodes: ["HF-MAT-C-15-03"],
  requiredConcepts: ["skalafaktor-k-lig-a1-over-a"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ScaleFactorParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("similar-triangles.scale-factor.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, Math.round(scaleFactor(params) * 100) / 100, 0.01, "similar-triangles.scale-factor.v1");
  },

  buildPromptDa(params) {
    return `En side på ${formatNumberDa(params.valueFrom)} cm i en trekant svarer til en side på ${formatNumberDa(params.valueTo)} cm i en ensvinklet trekant, man forstørrer eller formindsker til. Hvad er skalafaktoren k?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(scaleFactor(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const k = scaleFactor(params);
    const kind = k > 1 ? "en forstørrelse" : k < 1 ? "en formindskelse" : "samme størrelse";
    return `k = (siden man går til) / (siden man går fra) = ${formatNumberDa(params.valueTo)}/${formatNumberDa(params.valueFrom)} = ${formatNumberDa(Math.round(k * 100) / 100)}. Da k ${k > 1 ? ">" : k < 1 ? "<" : "="} 1, beskriver det ${kind}.`;
  },

  buildHintsDa() {
    return ["k = (siden i den trekant du går TIL) divideret med (den tilsvarende side i den trekant du går FRA)."];
  },

  boundaryParams() {
    return [
      { valueFrom: 4, valueTo: 10 }, // the manuscript's own example (k=2,5)
      { valueFrom: 10, valueTo: 4 }, // the manuscript's own reverse direction (k=0,4)
      { valueFrom: 8, valueTo: 12 }, // the manuscript's own practice example (k=1,5)
    ];
  },
};
