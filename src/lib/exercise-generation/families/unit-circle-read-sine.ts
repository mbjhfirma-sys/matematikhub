import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { pointOnUnitCircle, EXACT_UNIT_CIRCLE_ANGLES } from "@/lib/math/unit-circle";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * unit-circle.read-sine.v1 — HF-MAT-C-17-05 ("Sinus i enhedscirklen").
 * Mirrors unit-circle.read-cosine.v1 exactly, reading the y-coordinate
 * instead of the x — same restricted 0°-90° scope, same shared
 * `UnitCircleDiagram` (highlight="sine").
 */

export type ReadSineParams = { angleDegrees: number };

function buildCandidate(rng: Rng): ReadSineParams {
  return { angleDegrees: randInt(rng, 0, 90) };
}

function validateParams(params: ReadSineParams): string[] {
  const issues: string[] = [];
  if (params.angleDegrees < 0 || params.angleDegrees > 90) issues.push("angleDegrees must be between 0 and 90 (inclusive) — this lesson's own stated scope");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const unitCircleReadSineFamily: ExerciseFamilyDefinition<ReadSineParams, DecimalField> = {
  familyId: "unit-circle.read-sine.v1",
  generatorVersion: "unit-circle-read-sine-v1",
  supportedLessonCodes: ["HF-MAT-C-17-05"],
  requiredConcepts: ["sinus-er-y-koordinaten-paa-enhedscirklen"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ReadSineParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("unit-circle.read-sine.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const liveSine = Math.sin((params.angleDegrees * Math.PI) / 180);
    return verifyByRecomputation(answerKey.expected, liveSine, 0.02, "unit-circle.read-sine.v1");
  },

  buildPromptDa(params) {
    return `Punktet P på enhedscirklen svarer til vinklen ${params.angleDegrees}°. Aflæs sinus til vinklen — altså y-koordinaten for P. (Rund af til 2 decimaler.)`;
  },

  buildAnswerKey(params): DecimalField {
    const { y } = pointOnUnitCircle(params.angleDegrees);
    return { kind: "decimal", expected: Math.round(y * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const { y } = pointOnUnitCircle(params.angleDegrees);
    const rounded = Math.round(y * 100) / 100;
    const sign = EXACT_UNIT_CIRCLE_ANGLES.includes(params.angleDegrees) ? "=" : "≈";
    return `Sinus til ${params.angleDegrees}° er y-koordinaten for punktet P på enhedscirklen: sin(${params.angleDegrees}°) ${sign} ${formatNumberDa(rounded)}.`;
  },

  buildHintsDa() {
    return ["Sinus er den LODRETTE koordinat for punktet — følg punktet vandret hen til y-aksen og aflæs der."];
  },

  boundaryParams() {
    return [{ angleDegrees: 0 }, { angleDegrees: 90 }, { angleDegrees: 30 }, { angleDegrees: 60 }];
  },
};
