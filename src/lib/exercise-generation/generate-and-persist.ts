import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema/lessons";
import { lessonContentBlocks, type InteractiveExerciseContent } from "@/lib/db/schema/content-blocks";
import { validateInteractiveExerciseContent } from "@/lib/curriculum-pipeline/validate";
import { submitForReview } from "@/lib/curriculum-pipeline/status";
import { createRng } from "./rng";
import { getFamily } from "./registry";
import { registerAllFamilies } from "./families/index";
import { getLessonContext } from "./lesson-contexts";
import { isFamilyEligibleForLesson } from "./family-eligibility";
import type { TriangleTaskGivens } from "@/lib/validation/triangle-task";
import type { TriangleTaskAnswerKey } from "./families/triangle-task";

registerAllFamilies();

/**
 * Generates one new triangle-task instance for a lesson and persists it as
 * a draft `lesson_content_block`, submitted for human review — the exact
 * same gate every other content path in this pipeline already goes
 * through (never auto-published, never bypassing the existing publication
 * safeguard). This is the "real student-facing route" the generated
 * content ultimately travels through: once approved, `TriangleTaskExercise`
 * renders it exactly like the two hand-authored reference instances,
 * because it IS the same `triangle_task` content shape — no separate
 * delivery path for generated vs. authored content.
 *
 * Reproducibility (§20/§21): the same (familyId, generatorVersion,
 * catalogueCode, seed) tuple always produces byte-identical params, because
 * createRng is a pure function of that same string and generateParams draws
 * all of its randomness through it, never through Math.random(). Calling
 * this twice with the same seed inserts two separate DB rows (each a
 * logically distinct exercise instance a student could be assigned), but
 * their `params`/`promptDa`/`answerKey` are identical — verified directly
 * in tests/exercise-generation.test.ts, not just asserted here.
 */
export async function generateTriangleInstance(catalogueCode: string, seed: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) throw new Error(`${catalogueCode} not found — run the HF-C import first.`);

  const context = getLessonContext(catalogueCode);
  const family = getFamily<TriangleTaskGivens, TriangleTaskAnswerKey>("triangle-task.sin.right-triangle.v1");

  if (!isFamilyEligibleForLesson(family, catalogueCode)) {
    throw new Error(`${family.familyId} does not support ${catalogueCode}`);
  }
  if (!context.compatibleFamilyIds.includes(family.familyId)) {
    throw new Error(`${catalogueCode}'s lesson context does not permit ${family.familyId}`);
  }

  const rng = createRng(`${family.familyId}:${family.generatorVersion}:${catalogueCode}:${seed}`);
  const params = family.generateParams(rng, context);

  const promptDa = family.buildPromptDa(params);
  const answerKey = family.buildAnswerKey(params);
  const explanationDa = family.buildExplanationDa(params);
  const hintsDa = family.buildHintsDa(params);

  const content: InteractiveExerciseContent = {
    type: "interactive_exercise",
    kind: "triangle_task",
    promptDa,
    rightAngleVertex: params.rightAngleVertex,
    givenAngleVertex: params.givenAngleVertex,
    givenAngleDegrees: params.givenAngleDegrees,
    knownSideRole: params.knownSideRole,
    knownSideValue: params.knownSideValue,
    unknownSideRole: params.unknownSideRole,
    hintDa: hintsDa[0],
    generation: { familyId: family.familyId, generatorVersion: family.generatorVersion, seed },
  };

  const validation = validateInteractiveExerciseContent(content);
  if (!validation.valid) {
    throw new Error(
      `generated instance failed the deterministic gate (this is a generator bug, not expected): ` +
        validation.issues.map((i) => `${i.field}: ${i.message}`).join("; "),
    );
  }

  const existingBlocks = await db
    .select({ sortOrder: lessonContentBlocks.sortOrder })
    .from(lessonContentBlocks)
    .where(eq(lessonContentBlocks.lessonId, lesson.id));
  const nextSortOrder = (existingBlocks.length ? Math.max(...existingBlocks.map((b) => b.sortOrder)) : 0) + 1;

  const [inserted] = await db
    .insert(lessonContentBlocks)
    .values({
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: `Genereret øvelse (seed: ${seed})`,
      content,
      sortOrder: nextSortOrder,
      publicationStatus: "draft" as const,
    })
    .returning();

  await submitForReview(lesson.id, family.generatorVersion);

  return {
    lessonContentBlockId: inserted.id,
    familyId: family.familyId,
    generatorVersion: family.generatorVersion,
    seed,
    params,
    promptDa,
    answerKey,
    explanationDa,
    hintsDa,
  };
}
