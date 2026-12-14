import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * fraction-meaning.build-model.v1 — HF-MAT-C-02-01 ("Hvad er en brøk?"),
 * UNIFIED LEARNING EXPERIENCE directive §10's Stage 3 curated sequence,
 * objective "construct/shade a fraction model". The one objective in
 * this sequence that genuinely needs an interactive model rather than a
 * text-answer field (§10: "provide an actual usable model, not just
 * large text-answer fields") — paired with GeneratedFractionModelExercise,
 * a clickable row of `denominator` equal parts the student shades.
 *
 * A proper fraction only (numerator < denominator) — a single figure's
 * worth of parts to click, not a multi-figure model; the improper-
 * fraction/multiple-wholes territory stays fraction-meaning.visualize.v1's
 * own, reused elsewhere in this same sequence.
 *
 * The answer key grades by COUNT (how many of the denominator's equal
 * parts are shaded), not WHICH specific parts — mathematically any
 * `numerator`-many parts shaded out of `denominator` equal parts
 * correctly represents the fraction, regardless of position.
 */

export type BuildModelParams = { denominator: number; numerator: number };

function buildCandidate(rng: Rng): BuildModelParams {
  const denominator = randInt(rng, 2, 10);
  const numerator = randInt(rng, 1, denominator - 1);
  return { denominator, numerator };
}

function validateParams(params: BuildModelParams): string[] {
  const issues: string[] = [];
  if (params.denominator < 2) issues.push("denominator must be at least 2");
  if (params.numerator < 1) issues.push("numerator must be at least 1");
  if (params.numerator >= params.denominator) issues.push("numerator must be less than denominator (a proper fraction)");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const fractionMeaningBuildModelFamily: ExerciseFamilyDefinition<BuildModelParams, DecimalField> = {
  familyId: "fraction-meaning.build-model.v1",
  generatorVersion: "fraction-meaning-build-model-v1",
  supportedLessonCodes: ["HF-MAT-C-02-01"],
  requiredConcepts: ["broek-som-del-af-helhed", "taeller-og-naevner"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): BuildModelParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-meaning.build-model.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  noIndependentCheckNeeded: "the answer key is a direct echo of params.numerator (how many of the denominator's equal parts should be shaded) — there is no derived value to independently re-check",

  buildPromptDa(params): string {
    return `Byg en model af brøken ${params.numerator}/${params.denominator}: klik for at markere ${params.denominator} lige store dele, så ${params.numerator} af dem er markeret.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.numerator, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params): string {
    return `${params.numerator} af de ${params.denominator} lige store dele skal være markeret for at vise brøken ${params.numerator}/${params.denominator} — det er ikke vigtigt HVILKE dele, kun hvor mange.`;
  },

  buildHintsDa(): string[] {
    return ["Klik på dele for at markere/afmarkere dem. Tæl de markerede dele — det skal være lige så mange som tælleren i brøken."];
  },
};
