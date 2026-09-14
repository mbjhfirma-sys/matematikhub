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
