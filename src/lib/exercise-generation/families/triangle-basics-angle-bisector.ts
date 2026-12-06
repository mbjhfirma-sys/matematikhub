import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-basics.angle-bisector.v1 — HF-MAT-C-14-11
 * ("Vinkelhalveringslinjen"). Targets the one exact numeric fact the
 * manuscript itself drills ("hvad er halvdelen af 80 grader?", "prøv med
 * 115 grader") — not the compass-and-straightedge CONSTRUCTION method,
 * which is a procedure to perform with physical/dynamic-geometry tools,
 * not a single checkable number. Deliberately allows odd angle values
 * (e.g. 115° -> 57,5°), matching the manuscript's own example exactly.
 */

export type AngleBisectorParams = { angleDegrees: number };

function buildCandidate(rng: Rng): AngleBisectorParams {
  return { angleDegrees: randInt(rng, 10, 170) };
}

function validateParams(params: AngleBisectorParams): string[] {
  const issues: string[] = [];
  if (!(params.angleDegrees > 0 && params.angleDegrees < 180)) issues.push("angleDegrees must be in (0,180)");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleBasicsAngleBisectorFamily: ExerciseFamilyDefinition<AngleBisectorParams, DecimalField> = {
  familyId: "triangle-basics.angle-bisector.v1",
  generatorVersion: "triangle-basics-angle-bisector-v1",
  supportedLessonCodes: ["HF-MAT-C-14-11"],
  requiredConcepts: ["vinkelhalveringslinje"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): AngleBisectorParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-basics.angle-bisector.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, params.angleDegrees / 2, 0, "triangle-basics.angle-bisector.v1");
  },

  buildPromptDa(params) {
    return `En vinkelhalveringslinje deler en vinkel på ${params.angleDegrees}° i to lige store vinkler. Hvor mange grader er hver af de to delvinkler?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.angleDegrees / 2, decimalPlaces: 1, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const half = params.angleDegrees / 2;
    return `En vinkelhalveringslinje deler vinklen i to PRÆCIS lige store dele: ${params.angleDegrees}° ÷ 2 = ${formatNumberDa(half)}°. De to delvinkler giver tilsammen ${formatNumberDa(half)}°+${formatNumberDa(half)}°=${params.angleDegrees}° igen.`;
  },

  buildHintsDa() {
    return ["Divider vinklen med 2 — vinkelhalveringslinjen deler den i to præcis lige store dele."];
  },

  boundaryParams() {
    return [
      { angleDegrees: 80 },
      { angleDegrees: 115 },
      { angleDegrees: 11 },
    ];
  },
};
