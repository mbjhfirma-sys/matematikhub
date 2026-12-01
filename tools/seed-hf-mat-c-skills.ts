/**
 * Backfills the missing `skills` row for every HF Matematik C lesson.
 *
 * Found during Directive G item 6's own verification: `skills` holds 129
 * rows (the original STX A-niveau roster seeded by `seed-curriculum-
 * catalogue.ts`, plus a single one-off HF-MAT-C-05-06 row from an early
 * pilot script), but only 1 of 287 HF-MAT-C lessons actually has one.
 * `recordPractiseResult` (`src/lib/evidence/recompute.ts`), called from
 * every dynamic-exercise completion via `getSkillIdForLesson`, silently
 * no-ops whenever a lesson has no skill row (`if (skillId) await
 * recordPractiseResult(...)`) — honest, safe code, but it meant mastery
 * evidence was never actually being recorded for virtually the entire
 * HF-C track, undermining every "demonstrated_supported vs. demonstrated
 * _independent" claim this session's own remediation/adaptive-learning
 * work makes. This is the fix: give every HF-MAT-C lesson the 1:1 skill
 * row the architecture already expects, using its own real catalogueCode
 * as the skill's `code` (unique, matches the lesson 1:1) and its own real
 * `objectiveDa` as the skill's description — never invented text.
 *
 * Idempotent — skips any lesson that already has a skill row (same
 * `select-then-insert-if-missing` pattern `seed-curriculum-catalogue.ts`
 * already uses), so running this again after more lessons are published
 * only adds rows for the newly-published ones.
 *
 * Usage: node --env-file=.env --import tsx tools/seed-hf-mat-c-skills.ts
 */
import { eq, like } from "drizzle-orm";
import { db } from "../src/lib/db";
import { lessons, skills } from "../src/lib/db/schema/lessons";

async function main() {
  const hfLessons = await db
    .select({ id: lessons.id, catalogueCode: lessons.catalogueCode, objectiveDa: lessons.objectiveDa })
    .from(lessons)
    .where(like(lessons.catalogueCode, "HF-MAT-C-%"));

  let created = 0;
  let alreadyPresent = 0;
  for (const lesson of hfLessons) {
    const [existing] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
    if (existing) {
      alreadyPresent++;
      continue;
    }
    await db.insert(skills).values({ lessonId: lesson.id, code: lesson.catalogueCode, descriptionDa: lesson.objectiveDa });
    created++;
  }

  console.log(`HF Matematik C lessons: ${hfLessons.length}`);
  console.log(`Already had a skill row: ${alreadyPresent}`);
  console.log(`Created: ${created}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
