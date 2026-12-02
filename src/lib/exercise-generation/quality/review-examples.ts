import { createRng } from "../rng";
import { getLessonContext } from "../lesson-contexts";
import type { ExerciseFamilyDefinition } from "../types";

/**
 * Shared, fixed example-generation for EVERY review path (Anthropic-API
 * and Claude-Code-session alike) — one implementation, so a reviewer
 * under either path sees the exact same representative instances for a
 * given family, not two independently-maintained sampling schemes that
 * could silently drift apart.
 *
 * 5, not 3 (remaining-critical-corrections directive §4's "expand review
 * examples beyond three default samples where needed to cover
 * meaningful mathematical variation") — 3 fixed seeds repeatedly missed
 * real variation a family's own manuscript cares about (confirmed
 * concretely: rounding.precision.v1's 3 original seeds all happened to
 * land on "round down", never exercising the manuscript's own "round up"/
 * "carries across a digit" cases; root-meaning.nth-root.v1's 3 seeds
 * never hit a negative radicand). Reviewing the Claude Code subscription
 * allowance costs no separately-billed API usage either way, so there's
 * no cost trade-off against doing this.
 */
export const REVIEW_SEEDS = ["ai-review-sample-1", "ai-review-sample-2", "ai-review-sample-3", "ai-review-sample-4", "ai-review-sample-5"] as const;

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
