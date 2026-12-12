import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { pointOnUnitCircle, EXACT_UNIT_CIRCLE_ANGLES } from "@/lib/math/unit-circle";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * unit-circle.read-cosine.v1 — HF-MAT-C-17-04 ("Cosinus i enhedscirklen").
 * Cosinus is read as the x-coordinate of the point on the unit circle for
 * a given angle — restricted to 0°-90° per this lesson's own scope
 * (excludedConcepts explicitly defers sinus/tangens to 17-05/17-06, and
 * every angle beyond the first quadrant to a later lesson this family
 * does not yet serve). Shares `UnitCircleDiagram` (highlight="cosine")
 * with 17-05/17-06 via `getGeneratedExerciseVisualAid` — one visual
 * system, not a new one per lesson.
 */

export type ReadCosineParams = { angleDegrees: number };

function buildCandidate(rng: Rng): ReadCosineParams {
  return { angleDegrees: randInt(rng, 0, 90) };
}

function validateParams(params: ReadCosineParams): string[] {
  const issues: string[] = [];
  if (params.angleDegrees < 0 || params.angleDegrees > 90) issues.push("angleDegrees must be between 0 and 90 (inclusive) — this lesson's own stated scope");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const unitCircleReadCosineFamily: ExerciseFamilyDefinition<ReadCosineParams, DecimalField> = {
  familyId: "unit-circle.read-cosine.v1",
  generatorVersion: "unit-circle-read-cosine-v1",
  supportedLessonCodes: ["HF-MAT-C-17-04"],
  requiredConcepts: ["cosinus-er-x-koordinaten-paa-enhedscirklen"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ReadCosineParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("unit-circle.read-cosine.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Math.cos called directly here, independent of pointOnUnitCircle's
    // own internal call to it — a genuinely separate evaluation path for
    // the same angle, same discipline as triangle-trig.table-value.v1's
    // own "live Math.sin/cos/tan" reference check.
    const liveCosine = Math.cos((params.angleDegrees * Math.PI) / 180);
    return verifyByRecomputation(answerKey.expected, liveCosine, 0.02, "unit-circle.read-cosine.v1");
  },

  buildPromptDa(params) {
    return `Punktet P på enhedscirklen svarer til vinklen ${params.angleDegrees}°. Aflæs cosinus til vinklen — altså x-koordinaten for P. (Rund af til 2 decimaler.)`;
  },

  buildAnswerKey(params): DecimalField {
    const { x } = pointOnUnitCircle(params.angleDegrees);
    return { kind: "decimal", expected: Math.round(x * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const { x } = pointOnUnitCircle(params.angleDegrees);
    const rounded = Math.round(x * 100) / 100;
    const sign = EXACT_UNIT_CIRCLE_ANGLES.includes(params.angleDegrees) ? "=" : "≈";
    return `Cosinus til ${params.angleDegrees}° er x-koordinaten for punktet P på enhedscirklen: cos(${params.angleDegrees}°) ${sign} ${formatNumberDa(rounded)}.`;
  },

  buildHintsDa() {
    return ["Cosinus er den VANDRETE koordinat for punktet — følg punktet lodret ned til x-aksen og aflæs der."];
  },

  boundaryParams() {
    return [{ angleDegrees: 0 }, { angleDegrees: 90 }, { angleDegrees: 60 }, { angleDegrees: 30 }];
  },
};
