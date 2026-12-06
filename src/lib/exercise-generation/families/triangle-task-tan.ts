import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import {
  type TriangleTaskGivens,
  type TriangleSideRole,
  solveTriangleTask,
  correctRelationship,
  describeScenarioDa,
  explainTriangleTask,
} from "@/lib/validation/triangle-task";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * triangle-task.tan.right-triangle.v1 — HF-MAT-C-17-09 ("Tangens i en
 * retvinklet trekant"). Mirrors `triangleTaskSinFamily`/
 * `triangleTaskCosFamily`, restricted to tangens — which connects
 * `opposite`/`adjacent` only (no hypotenuse at all), so `knownSideRole`/
 * `unknownSideRole` are drawn from that pair instead of pairing one of
 * them with `hypotenuse`.
 */

const GIVEN_ANGLE_OPTIONS_DEGREES = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const;
const KNOWN_SIDE_VALUE_RANGE = [4, 20] as const;

export type TriangleTaskTanAnswerKey = { unknownSideRole: TriangleSideRole; unknownValue: number };

function buildCandidate(rng: Rng): TriangleTaskGivens {
  const givenAngleDegrees = pick(rng, GIVEN_ANGLE_OPTIONS_DEGREES);
  const knownIsOpposite = rng() < 0.5;
  const knownSideRole: TriangleSideRole = knownIsOpposite ? "opposite" : "adjacent";
  const unknownSideRole: TriangleSideRole = knownIsOpposite ? "adjacent" : "opposite";
  const knownSideValue = randInt(rng, KNOWN_SIDE_VALUE_RANGE[0], KNOWN_SIDE_VALUE_RANGE[1]);

  return {
    rightAngleVertex: "C",
    givenAngleVertex: "A",
    givenAngleDegrees,
    knownSideRole,
    knownSideValue,
    unknownSideRole,
  };
}

function validateParams(params: TriangleTaskGivens): string[] {
  const issues: string[] = [];
  if (params.rightAngleVertex === params.givenAngleVertex) issues.push("givenAngleVertex must differ from rightAngleVertex");
  if (params.knownSideRole === params.unknownSideRole) issues.push("unknownSideRole must differ from knownSideRole");
  if (!(params.givenAngleDegrees > 0 && params.givenAngleDegrees < 90)) issues.push("givenAngleDegrees must be strictly between 0 and 90");
  if (!(params.knownSideValue > 0)) issues.push("knownSideValue must be a positive number");
  if (issues.length > 0) return issues;

  if (!solveTriangleTask(params)) issues.push("the given angle and side do not determine a valid triangle");
  const relationship = correctRelationship(params.knownSideRole, params.unknownSideRole);
  if (relationship !== "tan") {
    issues.push(`relationship "${relationship}" is outside HF-MAT-C-17-09's manuscript scope (this lesson teaches tan only)`);
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTaskTanFamily: ExerciseFamilyDefinition<TriangleTaskGivens, TriangleTaskTanAnswerKey> = {
  familyId: "triangle-task.tan.right-triangle.v1",
  generatorVersion: "triangle-task-tan-v1",
  supportedLessonCodes: ["HF-MAT-C-17-09"],
  requiredConcepts: ["tangens-i-retvinklet-trekant", "forhold-mellem-de-to-kateter"],
  initialStage: "identify",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): TriangleTaskGivens {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error(
      `triangle-task.tan.right-triangle.v1: exhausted ${MAX_GENERATION_ATTEMPTS} attempts without a valid instance — ` +
        "this is a generator logic bug (the candidate space should always be valid), not a data problem.",
    );
  },

  validateParams,

  buildPromptDa(params) {
    return describeScenarioDa(params);
  },

  buildAnswerKey(params): TriangleTaskTanAnswerKey {
    const sides = solveTriangleTask(params);
    if (!sides) throw new Error("buildAnswerKey called with unsolvable params — validateParams should have caught this first");
    return { unknownSideRole: params.unknownSideRole, unknownValue: sides[params.unknownSideRole] };
  },

  buildExplanationDa(params) {
    return explainTriangleTask(params);
  },

  buildHintsDa(params) {
    return [
      `Start med at afgøre, om den ukendte side er den hosliggende eller den modstående katete for vinkel ${params.givenAngleVertex}.`,
      `Denne lektion bruger kun tangens: tan(${params.givenAngleVertex}) = modstående katete / hosliggende katete.`,
    ];
  },

  referenceCheck(params, answerKey) {
    const tanTheta = Math.tan((params.givenAngleDegrees * Math.PI) / 180);
    const expectedAdjacent = params.knownSideRole === "adjacent" ? params.knownSideValue : params.knownSideValue / tanTheta;
    const expectedOpposite = params.knownSideRole === "opposite" ? params.knownSideValue : expectedAdjacent * tanTheta;
    const expected = answerKey.unknownSideRole === "adjacent" ? expectedAdjacent : expectedOpposite;
    return verifyByRecomputation(answerKey.unknownValue, expected, 1e-6 * Math.max(1, Math.abs(expected)), "triangle-task.tan.right-triangle.v1");
  },
};
