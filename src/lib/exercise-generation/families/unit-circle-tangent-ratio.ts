import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { pointOnUnitCircle, tangentOfAngle } from "@/lib/math/unit-circle";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * unit-circle.tangent-ratio.v1 — HF-MAT-C-17-06 ("Tangens i
 * enhedscirklen"). Angle restricted to 10°-70° (not the full 0°-90°):
 * tan(v) grows without bound as v→90°, so a wider range would make the
 * graded value itself unstable against normal reading precision, and
 * 0°/90° are each already a *separate*, purely conceptual point this
 * lesson makes (tan(0°)=0 trivially; tan(90°) undefined) rather than a
 * "compute this ratio" instance — both are covered in `buildExplanationDa`
 * for every instance regardless of the angle actually drawn, matching
 * this lesson's own `expectedAbilities` ("...og forklare hvorfor tangens
 * til 90° ikke er defineret") without needing a second question template
 * only for that one fact.
 */

export type TangentRatioParams = { angleDegrees: number };

const MIN_ANGLE = 10;
const MAX_ANGLE = 70;

function buildCandidate(rng: Rng): TangentRatioParams {
  return { angleDegrees: randInt(rng, MIN_ANGLE, MAX_ANGLE) };
}

function validateParams(params: TangentRatioParams): string[] {
  const issues: string[] = [];
  if (params.angleDegrees < MIN_ANGLE || params.angleDegrees > MAX_ANGLE) {
    issues.push(`angleDegrees must be between ${MIN_ANGLE} and ${MAX_ANGLE} — kept away from 90° where tan(v) grows without bound`);
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const unitCircleTangentRatioFamily: ExerciseFamilyDefinition<TangentRatioParams, DecimalField> = {
  familyId: "unit-circle.tangent-ratio.v1",
  generatorVersion: "unit-circle-tangent-ratio-v1",
  supportedLessonCodes: ["HF-MAT-C-17-06"],
  requiredConcepts: ["tangens-er-sinus-over-cosinus"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): TangentRatioParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("unit-circle.tangent-ratio.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Math.tan called directly — a genuinely separate evaluation path
    // from tangentOfAngle's own sin/cos division.
    const liveTangent = Math.tan((params.angleDegrees * Math.PI) / 180);
    return verifyByRecomputation(answerKey.expected, liveTangent, 0.03, "unit-circle.tangent-ratio.v1");
  },

  buildPromptDa(params) {
    return `Punktet P på enhedscirklen svarer til vinklen ${params.angleDegrees}°. Beregn tangens til vinklen som tan(v) = sin(v)/cos(v). (Rund af til 2 decimaler.)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(tangentOfAngle(params.angleDegrees) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const { x, y } = pointOnUnitCircle(params.angleDegrees);
    const sinValue = formatNumberDa(Math.round(y * 100) / 100);
    const cosValue = formatNumberDa(Math.round(x * 100) / 100);
    const tanValue = formatNumberDa(Math.round(tangentOfAngle(params.angleDegrees) * 100) / 100);
    return `tan(${params.angleDegrees}°) = sin(${params.angleDegrees}°)/cos(${params.angleDegrees}°) ≈ ${sinValue}/${cosValue} ≈ ${tanValue}. Bemærk: når vinklen nærmer sig 90°, går cosinus mod 0, og tangens bliver derfor større og større — ved præcis 90° er cosinus 0, og tangens er IKKE defineret, fordi man ikke kan dividere med 0.`;
  },

  buildHintsDa() {
    return ["Aflæs cosinus (x-koordinaten) og sinus (y-koordinaten) for punktet, og divider sinus med cosinus."];
  },

  boundaryParams() {
    return [{ angleDegrees: 45 }, { angleDegrees: 30 }, { angleDegrees: 60 }, { angleDegrees: MIN_ANGLE }, { angleDegrees: MAX_ANGLE }];
  },
};
