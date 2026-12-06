import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * similar-triangles.shadow-height.v1 — HF-MAT-C-15-05 ("Ensvinklede
 * trekanter i virkeligheden"). Reproduces the manuscript's own worked
 * example structure exactly: a person's height/shadow and an object's
 * shadow, both measured at the same moment (parallel sunlight), give
 * h_object = h_person · (skygge_objekt / skygge_person).
 */

export type ShadowHeightParams = { personHeight: number; personShadow: number; objectShadow: number };

function objectHeight(params: ShadowHeightParams): number {
  return params.personHeight * (params.objectShadow / params.personShadow);
}

function buildCandidate(rng: Rng): ShadowHeightParams {
  return {
    personHeight: randInt(rng, 14, 20) / 10,
    personShadow: randInt(rng, 8, 20) / 10,
    objectShadow: randInt(rng, 20, 200) / 10,
  };
}

function validateParams(params: ShadowHeightParams): string[] {
  const issues: string[] = [];
  if (!(params.personHeight > 0)) issues.push("personHeight must be positive");
  if (!(params.personShadow > 0)) issues.push("personShadow must be positive");
  if (!(params.objectShadow > 0)) issues.push("objectShadow must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const similarTrianglesShadowHeightFamily: ExerciseFamilyDefinition<ShadowHeightParams, DecimalField> = {
  familyId: "similar-triangles.shadow-height.v1",
  generatorVersion: "similar-triangles-shadow-height-v1",
  supportedLessonCodes: ["HF-MAT-C-15-05"],
  requiredConcepts: ["skygge-ensvinklede-trekanter"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ShadowHeightParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("similar-triangles.shadow-height.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, Math.round(objectHeight(params) * 10) / 10, 0.1, "similar-triangles.shadow-height.v1");
  },

  buildPromptDa(params) {
    return `En person er ${formatNumberDa(params.personHeight)} m høj, og personens skygge er ${formatNumberDa(params.personShadow)} m lang. På samme tidspunkt er en bygnings skygge ${formatNumberDa(params.objectShadow)} m lang. Hvor høj er bygningen?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(objectHeight(params) * 10) / 10, decimalPlaces: 1, absoluteTolerance: 0.1 };
  },

  buildExplanationDa(params) {
    const k = params.objectShadow / params.personShadow;
    const height = objectHeight(params);
    return `De to skygge-trekanter er ensvinklede (samme solvinkel). Skalafaktoren fra personen til bygningen er ${formatNumberDa(params.objectShadow)}/${formatNumberDa(params.personShadow)} = ${formatNumberDa(Math.round(k * 100) / 100)}. Bygningens højde = ${formatNumberDa(params.personHeight)}·${formatNumberDa(Math.round(k * 100) / 100)} ≈ ${formatNumberDa(Math.round(height * 10) / 10)} m.`;
  },

  buildHintsDa() {
    return ["Skalafaktoren er bygningens skygge divideret med personens skygge.", "Gang personens højde med den samme skalafaktor."];
  },

  boundaryParams() {
    return [
      { personHeight: 1.8, personShadow: 1.2, objectShadow: 6 }, // the manuscript's own example (height=9)
      { personHeight: 1.8, personShadow: 1.2, objectShadow: 8 }, // the manuscript's own follow-up (height=12)
    ];
  },
};
