import { createRng } from "../rng";
import { getLessonContext } from "../lesson-contexts";
import type { ExerciseFamilyDefinition } from "../types";

/**
 * Shared, fixed example-generation for EVERY review path (Anthropic-API
 * and Claude-Code-session alike) — one implementation, so a reviewer
 * under either path sees the exact same 3 representative instances for
 * a given family, not two independently-maintained sampling schemes
 * that could silently drift apart.
 */
export const REVIEW_SEEDS = ["ai-review-sample-1", "ai-review-sample-2", "ai-review-sample-3"] as const;

export type ReviewExample = { promptDa: string; hintsDa: string[]; explanationDa: string };

export function buildReviewExamples(
  family: ExerciseFamilyDefinition<unknown, unknown>,
  context: ReturnType<typeof getLessonContext>,
): ReviewExample[] {
  return REVIEW_SEEDS.map((seedTag) => {
    const seed = `${family.familyId}:${family.generatorVersion}:${seedTag}`;
    const rng = createRng(seed);
    const params = family.generateParams(rng, context);
    return {
      promptDa: family.buildPromptDa(params),
      hintsDa: family.buildHintsDa(params),
      explanationDa: family.buildExplanationDa(params),
    };
  });
}
