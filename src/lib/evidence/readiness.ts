import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { skillEvidence, skills, lessons } from "@/lib/db/schema";

export type ReadinessRow = {
  lessonId: string;
  lessonTitleDa: string;
  category: string;
  state: string;
  hintUsedFlag: boolean;
  updatedAt: Date;
  retainedCheckAt: Date | null;
};

/**
 * Per-skill evidence breakdown for a user — deliberately not a blended
 * score (brief §4 / the Phase 1 design note both rule that out). Callers
 * render this as a transparent tally, not an average.
 */
export async function getReadinessReport(userId: string): Promise<ReadinessRow[]> {
  const rows = await db
    .select({
      lessonId: lessons.id,
      lessonTitleDa: lessons.titleDa,
      category: lessons.category,
      state: skillEvidence.state,
      hintUsedFlag: skillEvidence.hintUsedFlag,
      updatedAt: skillEvidence.updatedAt,
      retainedCheckAt: skillEvidence.retainedCheckAt,
    })
    .from(skillEvidence)
    .innerJoin(skills, eq(skills.id, skillEvidence.skillId))
    .innerJoin(lessons, eq(lessons.id, skills.lessonId))
    .where(eq(skillEvidence.userId, userId))
    .orderBy(lessons.titleDa);
  return rows;
}

/**
 * Directive J item 5 — "provide a personalized review queue using actual
 * HF skill evidence." The underlying signal (`retainedCheckAt`) already
 * existed and was already written by `recordDemonstrateResult`
 * (Directive I) — this page's own grid even already computed a
 * "Klar til repetition" badge from it — but nothing yet turned it into a
 * prioritized, actionable list. Reuses `getReadinessReport` rather than a
 * second query; only independently-mastered or previously-retained
 * skills are eligible (never "needs_practice", which belongs in ordinary
 * practice, not a retention review), and only once actually due, sorted
 * most-overdue first so the queue has a real priority order, not just a
 * filtered set.
 */
export async function getDueReviewQueue(userId: string): Promise<ReadinessRow[]> {
  const rows = await getReadinessReport(userId);
  const now = Date.now();
  return rows
    .filter((r) => (r.state === "demonstrated_independent" || r.state === "retained") && !!r.retainedCheckAt && r.retainedCheckAt.getTime() <= now)
    .sort((a, b) => a.retainedCheckAt!.getTime() - b.retainedCheckAt!.getTime());
}
