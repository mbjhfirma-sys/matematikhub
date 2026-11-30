import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, trackLessonMappings, users, skillEvidence, skills, tracks } from "@/lib/db/schema";

export type StudentTrack = { programme: string; level: string; displayName: string };

/** Separate from the catalogue queries below so a page can render
 * level-specific framing (e.g. "your exam is oral-only") without having to
 * infer it from every lesson row's exam-scope status. */
export async function getStudentTrack(userId: string): Promise<StudentTrack | null> {
  const [fullUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!fullUser?.trackId) return null;
  const [track] = await db
    .select({ programme: tracks.programme, level: tracks.level, displayName: tracks.displayName })
    .from(tracks)
    .where(eq(tracks.id, fullUser.trackId))
    .limit(1);
  return track ?? null;
}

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
  writtenExamStatus: string;
  oralScopeStatus: string;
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
      writtenExamStatus: trackLessonMappings.writtenExamStatus,
      oralScopeStatus: trackLessonMappings.oralScopeStatus,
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

  const evidenceByLesson = await getEvidenceByLesson(userId);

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
      writtenExamStatus: l.writtenExamStatus,
      oralScopeStatus: l.oralScopeStatus,
    };
  });
}

type EvidenceRow = {
  lessonId: string;
  state: string;
  hintUsedFlag: boolean;
  retainedCheckAt: Date | null;
  updatedAt: Date | null;
};

async function getEvidenceByLesson(userId: string): Promise<Map<string, EvidenceRow>> {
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
  return new Map(evidenceRows.map((r) => [r.lessonId, r]));
}

export type CourseCatalogueRow = {
  id: string;
  catalogueCode: string;
  titleDa: string;
  category: string;
  objectiveDa: string;
  sortOrder: number;
  chapterId: string | null;
  // A track-lesson mapping's own publication status — separate from the
  // lesson's own draft/published status, since a lesson could in principle
  // be ready while a specific track's mapping still awaits review. Whether
  // a card is clickable follows this, not the lesson's status.
  isActionable: boolean;
  hasWrittenPractice: boolean;
  state: string;
  retainedCheckAt: Date | null;
  writtenExamStatus: string;
  oralScopeStatus: string;
};

/**
 * The full curriculum map for the student's track — every mapped lesson,
 * published or still draft_requires_educator_review — for the Courses page
 * to render as a browsable catalogue. Dashboard/Practice/Exam Center should
 * keep using getLessonsOverview, which stays published-only.
 */
export async function getCourseCatalogue(userId: string): Promise<CourseCatalogueRow[]> {
  const [fullUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!fullUser?.trackId) return [];

  const rows = await db
    .select({
      id: lessons.id,
      catalogueCode: lessons.catalogueCode,
      titleDa: lessons.titleDa,
      category: lessons.category,
      objectiveDa: lessons.objectiveDa,
      sortOrder: trackLessonMappings.sortOrder,
      chapterId: lessons.chapterId,
      publicationStatus: trackLessonMappings.publicationStatus,
      hasWrittenPractice: lessons.writtenPracticeConfig,
      writtenExamStatus: trackLessonMappings.writtenExamStatus,
      oralScopeStatus: trackLessonMappings.oralScopeStatus,
    })
    .from(trackLessonMappings)
    .innerJoin(lessons, eq(trackLessonMappings.lessonId, lessons.id))
    .where(eq(trackLessonMappings.trackId, fullUser.trackId))
    .orderBy(trackLessonMappings.sortOrder);

  const evidenceByLesson = await getEvidenceByLesson(userId);

  return rows.map((l) => {
    const ev = evidenceByLesson.get(l.id);
    return {
      id: l.id,
      catalogueCode: l.catalogueCode,
      titleDa: l.titleDa,
      category: l.category,
      objectiveDa: l.objectiveDa,
      sortOrder: l.sortOrder,
      chapterId: l.chapterId,
      isActionable: l.publicationStatus === "published",
      hasWrittenPractice: !!l.hasWrittenPractice,
      state: ev?.state ?? "not_assessed",
      retainedCheckAt: ev?.retainedCheckAt ?? null,
      writtenExamStatus: l.writtenExamStatus,
      oralScopeStatus: l.oralScopeStatus,
    };
  });
}
