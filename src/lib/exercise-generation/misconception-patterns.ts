import { and, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { misconceptionOccurrences, exerciseInstances, lessons } from "@/lib/db/schema";

/**
 * "Mine fejl" read model (Learning Science directive §8) — groups the
 * already-persisted misconception occurrences (`misconception-log.ts`'s
 * `misconceptionOccurrences`, written from the same free classification
 * every wrong answer already computes) into real, recurring patterns.
 *
 * Aggregated in application code, not SQL `GROUP BY`, matching this
 * codebase's existing convention (`getReadinessReport` in
 * `src/lib/evidence/readiness.ts`): fetch the flat rows for one user,
 * then reduce — simpler to read and consistent with the rest of the repo.
 */
export type MisconceptionPattern = {
  lessonId: string;
  lessonTitleDa: string;
  catalogueCode: string;
  category: string;
  familyId: string;
  misconceptionLabel: string;
  /** Distinct exercise instances this label was seen on — NOT raw rows.
   * A student retrying the same stuck problem five times logs five rows
   * against one instance; that is one stuck moment, not a recurring
   * pattern. Only counting distinct instances keeps this honest. */
  instanceCount: number;
  lastSeenAt: Date;
  firstSeenAt: Date;
};

/**
 * Directive §8: "do not assign a specific misconception without
 * sufficient mathematical evidence." A label must have shown up on at
 * least this many DIFFERENT exercise instances — matching the same
 * `wrongAttempts >= 2` bar already used everywhere else in this module
 * before a single instance's own remediation ladder engages — before
 * "Mine fejl" treats it as a real, recurring pattern worth surfacing.
 */
const MIN_INSTANCES_TO_SURFACE = 2;

export async function getMisconceptionPatterns(userId: string): Promise<MisconceptionPattern[]> {
  const rows = await db
    .select({
      lessonId: lessons.id,
      lessonTitleDa: lessons.titleDa,
      catalogueCode: lessons.catalogueCode,
      category: lessons.category,
      familyId: exerciseInstances.familyId,
      exerciseInstanceId: misconceptionOccurrences.exerciseInstanceId,
      misconceptionLabel: misconceptionOccurrences.misconceptionLabel,
      createdAt: misconceptionOccurrences.createdAt,
    })
    .from(misconceptionOccurrences)
    .innerJoin(exerciseInstances, eq(exerciseInstances.id, misconceptionOccurrences.exerciseInstanceId))
    .innerJoin(lessons, eq(lessons.id, exerciseInstances.lessonId))
    .where(
      and(eq(misconceptionOccurrences.userId, userId), eq(misconceptionOccurrences.misconceptionConfidence, "specific")),
    );

  type Accumulator = Omit<MisconceptionPattern, "instanceCount"> & { instanceIds: Set<string> };
  const byKey = new Map<string, Accumulator>();

  // Grouping key is (lessonId, familyId), NOT the literal label text.
  // Every family's `buildMisconceptionFeedbackDa` hook (misconception.ts)
  // embeds that INSTANCE's own numbers into the Danish sentence (e.g.
  // "(1+2 over 3+4)") — two instances of the exact same mistake kind
  // produce two different strings. Today every family has exactly one
  // confidence:"specific" branch, so familyId alone already identifies
  // the mistake kind precisely; `misconceptionLabel` below is kept purely
  // as the most recent occurrence's display text, not an identity key.
  // If a family ever grows a second distinct specific-mistake branch,
  // this grouping needs a real sub-kind key alongside familyId.
  for (const row of rows) {
    const key = `${row.lessonId}::${row.familyId}`;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, {
        lessonId: row.lessonId,
        lessonTitleDa: row.lessonTitleDa,
        catalogueCode: row.catalogueCode,
        category: row.category,
        familyId: row.familyId,
        misconceptionLabel: row.misconceptionLabel,
        lastSeenAt: row.createdAt,
        firstSeenAt: row.createdAt,
        instanceIds: new Set([row.exerciseInstanceId]),
      });
      continue;
    }
    existing.instanceIds.add(row.exerciseInstanceId);
    if (row.createdAt > existing.lastSeenAt) {
      existing.lastSeenAt = row.createdAt;
      existing.misconceptionLabel = row.misconceptionLabel;
    }
    if (row.createdAt < existing.firstSeenAt) existing.firstSeenAt = row.createdAt;
  }

  return Array.from(byKey.values())
    .filter((p) => p.instanceIds.size >= MIN_INSTANCES_TO_SURFACE)
    .map(({ instanceIds, ...p }) => ({ ...p, instanceCount: instanceIds.size }))
    .sort((a, b) => b.lastSeenAt.getTime() - a.lastSeenAt.getTime());
}

/**
 * Honest improvement signal for one pattern (directive §8: "track whether
 * the misconception... decreases over time... not merely accumulate a
 * record of wrong answers"). Real, not invented: compares how recently
 * the label last fired against how long it has been recurring — if the
 * most recent occurrence is more than half the pattern's own lifespan
 * old, the student has gone a meaningfully long stretch without tripping
 * on it again relative to how often they used to.
 */
export function hasRecentlyImproved(pattern: MisconceptionPattern, now: Date): boolean {
  const lifespanMs = pattern.lastSeenAt.getTime() - pattern.firstSeenAt.getTime();
  if (lifespanMs <= 0) return false;
  const sinceLastMs = now.getTime() - pattern.lastSeenAt.getTime();
  return sinceLastMs > lifespanMs / 2;
}
