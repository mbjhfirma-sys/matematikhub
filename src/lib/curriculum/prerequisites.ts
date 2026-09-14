import { eq, and, inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { prerequisiteEdges, skills, lessons, skillEvidence } from "@/lib/db/schema";

export type PublishedPrerequisite = {
  lessonId: string;
  titleDa: string;
  skillId: string;
  evidenceState: string;
};

/**
 * Prerequisites whose lesson is actually published — never surfaces a link
 * into content that doesn't exist yet. Returns [] (not an error) when a
 * skill has prerequisite_edges rows but none of them are published, which
 * is the normal case while most of the catalogue is still draft metadata.
 */
export async function getPublishedPrerequisites(
  skillId: string,
  userId: string,
): Promise<PublishedPrerequisite[]> {
  const edges = await db
    .select({ prerequisiteSkillId: prerequisiteEdges.prerequisiteSkillId })
    .from(prerequisiteEdges)
    .where(eq(prerequisiteEdges.skillId, skillId));
  if (edges.length === 0) return [];

  const prereqSkillIds = edges.map((e) => e.prerequisiteSkillId);
  const rows = await db
    .select({ skillId: skills.id, lessonId: lessons.id, titleDa: lessons.titleDa })
    .from(skills)
    .innerJoin(lessons, eq(skills.lessonId, lessons.id))
    .where(and(inArray(skills.id, prereqSkillIds), eq(lessons.status, "published")));
  if (rows.length === 0) return [];

  const evidenceRows = await db
    .select({ skillId: skillEvidence.skillId, state: skillEvidence.state })
    .from(skillEvidence)
    .where(
      and(
        eq(skillEvidence.userId, userId),
        inArray(
          skillEvidence.skillId,
          rows.map((r) => r.skillId),
        ),
      ),
    );
  const stateBySkill = new Map(evidenceRows.map((r) => [r.skillId, r.state]));

  return rows.map((r) => ({
    lessonId: r.lessonId,
    titleDa: r.titleDa,
    skillId: r.skillId,
    evidenceState: stateBySkill.get(r.skillId) ?? "not_assessed",
  }));
}
