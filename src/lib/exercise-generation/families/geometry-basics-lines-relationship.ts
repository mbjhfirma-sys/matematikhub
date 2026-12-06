import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * geometry-basics.lines-relationship.v1 — HF-MAT-C-14-01 ("Geometriske
 * grundbegreber"). The first family of a genuinely new curriculum domain
 * (Euclidean geometry) — no existing family/widget is reusable here.
 * Targets the one crisp, randomizable numeric criterion this lesson
 * states explicitly: two lines crossing at exactly 90° are perpendicular
 * ("Hvis vinklen er 90 grader, siger vi, at linjerne er vinkelrette").
 * Same `CategoricalField` pattern as `exponential-function.classify-
 * monotonicity.v1` — pick the target category first, then generate a
 * concrete value consistent with it, so both classes are reliably
 * reachable rather than "ret" being a near-zero-probability accident of
 * a continuous draw.
 */

export type LinesRelationshipParams = { angleDegrees: number };
export type LinesRelationshipClass = "vinkelrette" | "ikke vinkelrette";

function classify(angleDegrees: number): LinesRelationshipClass {
  return angleDegrees === 90 ? "vinkelrette" : "ikke vinkelrette";
}

function buildCandidate(rng: Rng): LinesRelationshipParams {
  if (rng() < 0.5) return { angleDegrees: 90 };
  // Non-perpendicular: anything in (10,170) except 90, kept away from the
  // extremes so the angle reads as a genuine crossing, not a near-straight
  // or near-zero degenerate case.
  let angleDegrees = randInt(rng, 10, 170);
  if (angleDegrees === 90) angleDegrees = 91;
  return { angleDegrees };
}

function validateParams(params: LinesRelationshipParams): string[] {
  const issues: string[] = [];
  if (!(params.angleDegrees > 0 && params.angleDegrees < 180)) issues.push("angleDegrees must be strictly between 0 and 180");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const geometryBasicsLinesRelationshipFamily: ExerciseFamilyDefinition<LinesRelationshipParams, CategoricalField> = {
  familyId: "geometry-basics.lines-relationship.v1",
  generatorVersion: "geometry-basics-lines-relationship-v1",
  supportedLessonCodes: ["HF-MAT-C-14-01"],
  requiredConcepts: ["vinkelrette-linjer", "vinkel-mellem-to-linjer"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): LinesRelationshipParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("geometry-basics.lines-relationship.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = classify(params.angleDegrees);
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) {
      return { ok: false, detail: `lines-relationship: angleDegrees=${params.angleDegrees} independently classifies as "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `To rette linjer skærer hinanden. Dér, hvor de mødes, danner de en vinkel på ${params.angleDegrees}°. Er de to linjer vinkelrette på hinanden?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [classify(params.angleDegrees)], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    if (classify(params.angleDegrees) === "vinkelrette") {
      return `Vinklen mellem linjerne er netop 90°, og det er præcis definitionen på, at to linjer er vinkelrette på hinanden.`;
    }
    return `Vinklen mellem linjerne er ${params.angleDegrees}°, ikke 90° — linjerne er derfor IKKE vinkelrette på hinanden, selvom de stadig skærer hinanden.`;
  },

  buildHintsDa() {
    return ["Vinkelrette linjer danner netop en vinkel på 90° dér, hvor de mødes — sammenlign den opgivne vinkel med 90°."];
  },

  boundaryParams() {
    return [{ angleDegrees: 90 }, { angleDegrees: 89 }, { angleDegrees: 91 }];
  },
};
