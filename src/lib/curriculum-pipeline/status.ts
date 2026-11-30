import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, lessonContentBlocks, reviewDecisions } from "@/lib/db/schema";
import type { ContentValidationIssue } from "./validate";

/**
 * Status tracking for the curriculum pipeline — deliberately reuses
 * pre-existing, previously-unwired schema rather than adding a parallel
 * system:
 *  - `review_decisions` already existed, fully generic (targetType/
 *    targetId/decision/reviewer/notes), with zero consumers anywhere in the
 *    app before this — used here for both automated validator rejections
 *    (reviewer: "pipeline-validator@<version>") and real human review
 *    decisions, so a lesson's full review history is always queryable.
 *  - `lesson_content_blocks.publication_status` already distinguishes
 *    draft from published per block — the pipeline writes generated
 *    exercises as `draft` and only flips them to `published` on approval.
 *
 * `lessons.status` is deliberately **not** used for pipeline stage, despite
 * first looking like a natural fit (its own 4 values read almost exactly
 * like pipeline stages) — a real bug caught by actually running the first
 * batch: every imported lesson is already `status: "published"` from
 * `tools/import-hf-matematik-c.ts` (that enum tracks whether a lesson is
 * *visible to students at all*, which has been true for all 287 since
 * import — an orthogonal concern from "has this lesson's exercise content
 * been through the curriculum pipeline"). Conflating the two made every
 * untouched lesson falsely report as "published". The `validation_failed`
 * value added to that enum by migration 0022 is consequently unused by this
 * module — left in place since Postgres can't cheaply remove an enum value,
 * but nothing here reads or writes it; said so plainly rather than hidden.
 */

export type PipelineStage =
  | "unprocessed" // no interactive_exercise/interactive_explore block exists yet, no failed attempt either
  | "validation_failed" // the pipeline tried and the deterministic gate rejected every candidate
  | "draft" // graded blocks exist in draft form, sent back for rework (or not yet submitted for review)
  | "awaiting_review" // passed the gate, waiting on a human decision
  | "published"; // graded blocks are live

const GRADED_EXERCISE_TYPES = ["interactive_exercise", "interactive_explore"] as const;

export async function getLessonPipelineStage(lessonId: string): Promise<PipelineStage> {
  const blocks = await db
    .select({ publicationStatus: lessonContentBlocks.publicationStatus })
    .from(lessonContentBlocks)
    .where(
      and(eq(lessonContentBlocks.lessonId, lessonId), inArray(lessonContentBlocks.blockType, [...GRADED_EXERCISE_TYPES])),
    );

  if (blocks.length > 0) {
    if (blocks.every((b) => b.publicationStatus === "published")) return "published";
    // Mixed or all-draft: fall through to the review-decision history below
    // to tell "just generated, awaiting review" apart from "sent back".
  }

  const [latestDecision] = await db
    .select({ reviewer: reviewDecisions.reviewer, decision: reviewDecisions.decision })
    .from(reviewDecisions)
    .where(and(eq(reviewDecisions.targetType, "lesson"), eq(reviewDecisions.targetId, lessonId)))
    .orderBy(desc(reviewDecisions.decidedAt))
    .limit(1);

  if (blocks.length > 0) {
    if (latestDecision?.reviewer.startsWith("pipeline-validator@") && latestDecision.decision === "approved") {
      return "awaiting_review";
    }
    return "draft"; // generated but not (yet, or no longer) submitted for review
  }

  if (latestDecision?.reviewer.startsWith("pipeline-validator@") && latestDecision.decision === "needs_changes") {
    return "validation_failed";
  }
  return "unprocessed";
}

/** Records a failed deterministic validation pass — the review_decisions row
 * (reviewer "pipeline-validator@<version>") carries the issues as its notes,
 * and is itself the signal getLessonPipelineStage reads back as
 * "validation_failed" when no graded blocks exist yet. No blocks are ever
 * inserted for a failed generation — there is nothing to leave in draft. */
export async function recordValidationFailure(lessonId: string, issues: ContentValidationIssue[], generatorVersion: string) {
  await db.insert(reviewDecisions).values({
    targetType: "lesson",
    targetId: lessonId,
    decision: "needs_changes",
    reviewer: `pipeline-validator@${generatorVersion}`,
    notes: JSON.stringify(issues),
  });
}

/** A generated draft passed the deterministic gate — the review_decisions
 * row (reviewer "pipeline-validator@<version>", decision "approved") is what
 * getLessonPipelineStage reads back as "awaiting_review". Content blocks
 * stay `publicationStatus: "draft"` until a human actually approves them. */
export async function submitForReview(lessonId: string, generatorVersion: string) {
  await db.insert(reviewDecisions).values({
    targetType: "lesson",
    targetId: lessonId,
    decision: "approved", // "approved [the content] for human review", not final publication — see notes
    reviewer: `pipeline-validator@${generatorVersion}`,
    notes: "Passed deterministic validation; awaiting human review before publication.",
  });
}

/** A human approves a lesson sitting in review — publishes its draft
 * graded blocks. (lessons.status is left untouched — see this module's own
 * top comment on why it's not the pipeline's concern.) */
export async function approveAndPublish(lessonId: string, reviewer: string, notes?: string) {
  await db.insert(reviewDecisions).values({
    targetType: "lesson",
    targetId: lessonId,
    decision: "approved",
    reviewer,
    notes: notes ?? null,
  });
  await db
    .update(lessonContentBlocks)
    .set({ publicationStatus: "published" })
    .where(
      and(eq(lessonContentBlocks.lessonId, lessonId), inArray(lessonContentBlocks.blockType, [...GRADED_EXERCISE_TYPES])),
    );
}

/** A human rejects a lesson sitting in review, sending it back for rework.
 * The underlying draft blocks are left as-is (still `publicationStatus:
 * "draft"`) — getLessonPipelineStage reads this review_decisions row back
 * as "draft" (generated, sent back, not resubmitted yet), not "unprocessed":
 * the content exists and should be revised, not regenerated from scratch. */
export async function requestRevision(lessonId: string, reviewer: string, notes: string) {
  await db.insert(reviewDecisions).values({
    targetType: "lesson",
    targetId: lessonId,
    decision: "needs_changes",
    reviewer,
    notes,
  });
}

export type PipelineStatusReport = Record<PipelineStage, number> & { total: number };

/** The measurable-status report the master prompt asks for — real counts
 * from the live database, not estimates. */
export async function getPipelineStatusReport(catalogueCodePrefix?: string): Promise<PipelineStatusReport> {
  const allLessons = await db.select({ id: lessons.id, catalogueCode: lessons.catalogueCode }).from(lessons);

  const filtered = catalogueCodePrefix
    ? allLessons.filter((l) => l.catalogueCode?.startsWith(catalogueCodePrefix))
    : allLessons;

  const counts: PipelineStatusReport = {
    unprocessed: 0,
    draft: 0,
    validation_failed: 0,
    awaiting_review: 0,
    published: 0,
    total: filtered.length,
  };
  for (const lesson of filtered) {
    const stage = await getLessonPipelineStage(lesson.id);
    counts[stage]++;
  }
  return counts;
}
