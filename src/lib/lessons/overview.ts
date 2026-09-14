import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, trackLessonMappings, users, skillEvidence, skills } from "@/lib/db/schema";

export type LessonOverviewRow = {
  id: string;
  titleDa: string;
  category: string;
  sortOrder: number;
  hasWrittenPractice: boolean;
  state: string;
  hintUsedFlag: boolean;
  retainedCheckAt: Date | null;
  updatedAt: Date | null;
};

/**
 * The one query behind Dashboard, My Courses, Practice, and Exam Center —
 * they differ only in which subset they show and which action they lead
 * with, not in the underlying data. Written/oral-practice lessons
 * (Q01/Q03-style) carry hasWrittenPractice so hub pages that only make
 * sense for Practise/Demonstrate lessons can filter them out rather than
 * linking to a mode those lessons don't have.
 */
export async function getLessonsOverview(userId: string): Promise<LessonOverviewRow[]> {
  const [fullUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

  const rawLessons = await db
    .select({
      id: lessons.id,
      titleDa: lessons.titleDa,
      category: lessons.category,
      sortOrder: trackLessonMappings.sortOrder,
      hasWrittenPractice: lessons.writtenPracticeConfig,
    })
    .from(trackLessonMappings)
    .innerJoin(lessons, eq(trackLessonMappings.lessonId, lessons.id))
    .where(
      fullUser?.trackId
        ? and(
            eq(trackLessonMappings.trackId, fullUser.trackId),
            eq(trackLessonMappings.publicationStatus, "published"),
          )
        : eq(trackLessonMappings.publicationStatus, "published"),
    )
    .orderBy(trackLessonMappings.sortOrder);

  // Older/unset accounts can still reach here with trackId null — the query
  // above then matches every track's mappings, so the same lesson can come
  // back once per track. Deduplicate defensively rather than relying on the
  // query alone to never do that.
  const deduped = [...new Map(rawLessons.map((l) => [l.id, l])).values()];

  const evidenceRows = await db
    .select({
      lessonId: skills.lessonId,
      state: skillEvidence.state,
      hintUsedFlag: skillEvidence.hintUsedFlag,
      retainedCheckAt: skillEvidence.retainedCheckAt,
      updatedAt: skillEvidence.updatedAt,
    })
    .from(skillEvidence)
    .innerJoin(skills, eq(skills.id, skillEvidence.skillId))
    .where(eq(skillEvidence.userId, userId));
  const evidenceByLesson = new Map(evidenceRows.map((r) => [r.lessonId, r]));

  return deduped.map((l) => {
    const ev = evidenceByLesson.get(l.id);
    return {
      id: l.id,
      titleDa: l.titleDa,
      category: l.category,
      sortOrder: l.sortOrder,
      hasWrittenPractice: !!l.hasWrittenPractice,
      state: ev?.state ?? "not_assessed",
      hintUsedFlag: ev?.hintUsedFlag ?? false,
      retainedCheckAt: ev?.retainedCheckAt ?? null,
      updatedAt: ev?.updatedAt ?? null,
    };
  });
}
