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
 * The first real exercise family — triangle_task's sin-only right-triangle
 * vertical slice (HF-MAT-C-17-07, "Sinus i en retvinklet trekant").
 *
 * Deliberately reuses the existing, already-tested math untouched
 * (`solveTriangleTask`/`correctRelationship`/`describeScenarioDa`/
 * `explainTriangleTask` from `src/lib/validation/triangle-task.ts`) rather
 * than re-deriving it — this family is a thin generation layer on top of
 * math that was already correct; the only new work is *choosing* valid
 * parameters instead of a human picking one fixed set by hand.
 *
 * Right-angle vertex (C) and given-angle vertex (A) are kept fixed, matching
 * the lesson's own illustrated figure ("retvinklet trekant ABC med den rette
 * vinkel ved C") — varying which letter plays which role would add cosmetic
 * noise without changing the taught method, and risks drifting from the
 * manuscript's own diagram. What genuinely varies: the angle, the known
 * side's length, and which of {hypotenuse, opposite} is given vs. asked for
 * (both directions use the identical taught method — multiply/divide both
 * sides of sin(A) = modstående/hypotenuse — so both are manuscript-faithful).
 */

const GIVEN_ANGLE_OPTIONS_DEGREES = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const;
const KNOWN_SIDE_VALUE_RANGE = [4, 20] as const; // whole cm, matches the manuscript's own 10/12/16-style values

export type TriangleTaskAnswerKey = { unknownSideRole: TriangleSideRole; unknownValue: number };

function buildCandidate(rng: Rng): TriangleTaskGivens {
  const givenAngleDegrees = pick(rng, GIVEN_ANGLE_OPTIONS_DEGREES);
  const knownIsHypotenuse = rng() < 0.5;
  const knownSideRole: TriangleSideRole = knownIsHypotenuse ? "hypotenuse" : "opposite";
  const unknownSideRole: TriangleSideRole = knownIsHypotenuse ? "opposite" : "hypotenuse";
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

/** Independent of buildCandidate's own construction logic — mirrors
 * validate.ts's existing hand-authored-content checks, plus the one
 * constraint specific to generation: never leave this lesson's manuscript
 * scope (sin only — no cos/tan pair, which would require adjacent). */
function validateParams(params: TriangleTaskGivens): string[] {
  const issues: string[] = [];
  if (params.rightAngleVertex === params.givenAngleVertex) issues.push("givenAngleVertex must differ from rightAngleVertex");
  if (params.knownSideRole === params.unknownSideRole) issues.push("unknownSideRole must differ from knownSideRole");
  if (!(params.givenAngleDegrees > 0 && params.givenAngleDegrees < 90)) issues.push("givenAngleDegrees must be strictly between 0 and 90");
  if (!(params.knownSideValue > 0)) issues.push("knownSideValue must be a positive number");
  if (issues.length > 0) return issues;

  if (!solveTriangleTask(params)) issues.push("the given angle and side do not determine a valid triangle");
  const relationship = correctRelationship(params.knownSideRole, params.unknownSideRole);
  if (relationship !== "sin") {
    issues.push(`relationship "${relationship}" is outside HF-MAT-C-17-07's manuscript scope (this lesson teaches sin only)`);
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTaskSinFamily: ExerciseFamilyDefinition<TriangleTaskGivens, TriangleTaskAnswerKey> = {
  familyId: "triangle-task.sin.right-triangle.v1",
  generatorVersion: "triangle-task-v1",
  supportedLessonCodes: ["HF-MAT-C-17-07"],
  requiredConcepts: ["sinus-i-retvinklet-trekant", "forhold-mellem-modstaaende-katete-og-hypotenuse"],
  initialStage: "identify",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning"],

  // `context` isn't consulted yet — this family's only lesson (HF-MAT-C-17-07)
  // has one fixed scope (sin only), already enforced by validateParams below.
  // A future family that supports multiple lessons with differing scopes
  // would read context.excludedConcepts/compatibleFamilyIds here.
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): TriangleTaskGivens {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error(
      `triangle-task.sin.right-triangle.v1: exhausted ${MAX_GENERATION_ATTEMPTS} attempts without a valid instance — ` +
        "this is a generator logic bug (the candidate space should always be valid), not a data problem.",
    );
  },

  validateParams,

  buildPromptDa(params) {
    return describeScenarioDa(params);
  },

  buildAnswerKey(params): TriangleTaskAnswerKey {
    const sides = solveTriangleTask(params);
    if (!sides) throw new Error("buildAnswerKey called with unsolvable params — validateParams should have caught this first");
    return { unknownSideRole: params.unknownSideRole, unknownValue: sides[params.unknownSideRole] };
  },

  buildExplanationDa(params) {
    return explainTriangleTask(params);
  },

  buildHintsDa(params) {
    return [
      `Start med at afgøre, om den ukendte side rører ved vinkel ${params.givenAngleVertex} (og om den er hypotenusen).`,
      `Denne lektion bruger kun sinus: sin(${params.givenAngleVertex}) = modstående katete / hypotenuse.`,
    ];
  },

  // Independent of solveTriangleTask (which buildAnswerKey itself calls):
  // recomputes sin(A) = opposite/hypotenuse directly from the raw givens
  // in a FRESH expression, reading params.knownSideRole/knownSideValue
  // and answerKey.unknownSideRole/unknownValue directly rather than going
  // through the shared solver — catches a role-wiring bug in buildAnswerKey
  // (returning the wrong side for the asked-for role) even if
  // solveTriangleTask's own arithmetic is correct.
  referenceCheck(params, answerKey) {
    const sinTheta = Math.sin((params.givenAngleDegrees * Math.PI) / 180);
    const expectedHypotenuse = params.knownSideRole === "hypotenuse" ? params.knownSideValue : params.knownSideValue / sinTheta;
    const expectedOpposite = params.knownSideRole === "opposite" ? params.knownSideValue : expectedHypotenuse * sinTheta;
    const expected = answerKey.unknownSideRole === "hypotenuse" ? expectedHypotenuse : expectedOpposite;
    return verifyByRecomputation(answerKey.unknownValue, expected, 1e-6 * Math.max(1, Math.abs(expected)), "triangle-task.sin.right-triangle.v1");
  },
};
