import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * triangle-basics.angle-sum.v1 — HF-MAT-C-14-05 ("Vinkelsummen i en
 * trekant"). Direct application of A+B+C=180°: given two of the three
 * angles, find the third. Whole-degree values throughout, matching the
 * manuscript's own worked examples (65+45→70, 90+32→58, 48+72→60).
 *
 * Also serves HF-MAT-C-18-05 ("En side og to hosliggende vinkler – VSV")
 * and HF-MAT-C-18-06 ("To vinkler og en ikke-mellemliggende side –
 * VVS") — both lessons' own manuscripts use this exact same A+B+C=180°
 * calculation as their core computable step (18-05's own 45+45→90;
 * 18-06's own 180−30−90→60, and its "prøv selv" 50+60→70), framed around
 * triangle CONSTRUCTION rather than abstract angle practice, but
 * identical arithmetic — reusing this family directly rather than
 * duplicating it under a construction-flavored name, since
 * `buildPromptDa` is already generic ("En trekant har to vinkler på
 * X° og Y°...") and carries no 14-05-specific framing to conflict with.
 */

export type AngleSumParams = { angleA: number; angleB: number };

function thirdAngle(params: AngleSumParams): number {
  return 180 - params.angleA - params.angleB;
}

function buildCandidate(rng: Rng): AngleSumParams {
  const angleA = randInt(rng, 1, 170);
  const maxB = 179 - angleA;
  const angleB = randInt(rng, 1, maxB);
  return { angleA, angleB };
}

function validateParams(params: AngleSumParams): string[] {
  const issues: string[] = [];
  if (!(params.angleA > 0 && params.angleA < 180)) issues.push("angleA must be in (0,180)");
  if (!(params.angleB > 0 && params.angleB < 180)) issues.push("angleB must be in (0,180)");
  if (!(params.angleA + params.angleB < 180)) issues.push("angleA+angleB must be less than 180 so a positive third angle exists");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleBasicsAngleSumFamily: ExerciseFamilyDefinition<AngleSumParams, DecimalField> = {
  familyId: "triangle-basics.angle-sum.v1",
  generatorVersion: "triangle-basics-angle-sum-v1",
  supportedLessonCodes: ["HF-MAT-C-14-05", "HF-MAT-C-18-05", "HF-MAT-C-18-06"],
  requiredConcepts: ["trekantens-vinkelsum"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): AngleSumParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-basics.angle-sum.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, 180 - params.angleA - params.angleB, 0, "triangle-basics.angle-sum.v1");
  },

  buildPromptDa(params) {
    return `En trekant har to vinkler på ${params.angleA}° og ${params.angleB}°. Hvor stor er den tredje vinkel?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: thirdAngle(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const c = thirdAngle(params);
    return `De tre vinkler skal give 180° tilsammen. ${params.angleA}° + ${params.angleB}° = ${params.angleA + params.angleB}°. Den tredje vinkel er derfor 180° − ${params.angleA + params.angleB}° = ${c}°.`;
  },

  buildHintsDa(params) {
    return [`Læg de to kendte vinkler sammen: ${params.angleA}° + ${params.angleB}°.`, "Træk den sum fra 180° for at finde den tredje vinkel."];
  },

  boundaryParams() {
    return [
      { angleA: 1, angleB: 1 },
      { angleA: 89, angleB: 90 },
      { angleA: 90, angleB: 89 },
      { angleA: 1, angleB: 178 },
    ];
  },
};
