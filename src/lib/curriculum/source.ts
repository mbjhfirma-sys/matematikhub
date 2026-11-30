import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { trackLessonMappings, sourceRecords } from "@/lib/db/schema";

export type LessonSource = {
  title: string;
  url: string;
  sectionRef: string | null;
};

/**
 * The curriculum document backing this lesson's presence in the student's
 * own track — sourceRecords/trackLessonMappings already carry this (17 real
 * UVM.dk documents, seeded alongside the catalogue), it just wasn't shown
 * anywhere yet. Track-scoped rather than lesson-scoped: the same lesson can
 * map into several tracks, each against its own official document.
 */
export async function getLessonSource(lessonId: string, trackId: string | null): Promise<LessonSource | null> {
  if (!trackId) return null;

  const [row] = await db
    .select({ title: sourceRecords.title, url: sourceRecords.url, sectionRef: sourceRecords.sectionRef })
    .from(trackLessonMappings)
    .innerJoin(sourceRecords, eq(sourceRecords.id, trackLessonMappings.sourceRecordId))
    .where(and(eq(trackLessonMappings.lessonId, lessonId), eq(trackLessonMappings.trackId, trackId)))
    .limit(1);

  return row ?? null;
}
