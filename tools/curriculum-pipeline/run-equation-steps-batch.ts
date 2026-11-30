/**
 * Controlled-batch runner for the equation_steps domain generator —
 * processes a fixed, explicit list of catalogue codes (never "all 287",
 * never "every lesson in a hovedemne" without being told to), per the
 * master prompt's own "do not blindly generate all remaining lessons in a
 * single operation" instruction.
 *
 * Resumable: a lesson already in draft/review/published/validation_failed
 * is skipped, not regenerated — rerun this safely after fixing a prompt or
 * a lesson's source data, and only the lessons that still need it run.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/run-equation-steps-batch.ts CODE1 CODE2 ...
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks } from "../../src/lib/db/schema";
import { generateEquationStepsExercises, GENERATOR_VERSION } from "../../src/lib/curriculum-pipeline/generate-equation-steps";
import { getLessonPipelineStage, recordValidationFailure, submitForReview, getPipelineStatusReport } from "../../src/lib/curriculum-pipeline/status";

// The manuscript is deliberately never persisted to the database (see
// tools/import-hf-matematik-c.ts's own comment — it's author-only source
// material, kept out of any table a future query could expose to
// students), so the JSON file is its one real source of truth; lesson.
// category/titleDa/objectiveDa (hovedemne/underemne/laeringsmaal) do come
// from the DB, already populated correctly by that same importer.
type ManuscriptRow = { videoId: string; manuskrift: string };
const MANUSCRIPTS: ManuscriptRow[] = JSON.parse(
  readFileSync(path.join(__dirname, "../data/hf-matematik-c-287.json"), "utf-8"),
);

async function processLesson(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) {
    console.log(`  SKIP ${catalogueCode}: lesson not found`);
    return;
  }
  const manuscript = MANUSCRIPTS.find((m) => m.videoId === catalogueCode);
  if (!manuscript) {
    console.log(`  SKIP ${catalogueCode}: no manuscript entry found in the source JSON`);
    return;
  }

  const stage = await getLessonPipelineStage(lesson.id);
  if (stage !== "unprocessed") {
    console.log(`  SKIP ${catalogueCode}: already at stage "${stage}" (resumable — delete its blocks/reset status to reprocess)`);
    return;
  }

  console.log(`  GENERATE ${catalogueCode} (${lesson.titleDa})...`);
  const result = await generateEquationStepsExercises({
    catalogueCode: lesson.catalogueCode,
    hovedemne: lesson.category,
    underemne: lesson.titleDa,
    laeringsmaal: lesson.objectiveDa,
    manuskrift: manuscript.manuskrift,
  });

  if (!result.ok) {
    console.log(`  FAIL ${catalogueCode}: ${result.reason} — ${result.detail}`);
    await recordValidationFailure(
      lesson.id,
      result.issues ?? [{ field: "generation", message: `${result.reason}: ${result.detail}` }],
      GENERATOR_VERSION,
    );
    return;
  }

  await db.insert(lessonContentBlocks).values(
    result.exercises.map((exercise, i) => ({
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: exercise.titleDa,
      content: exercise.content,
      sortOrder: i + 1,
      publicationStatus: "draft" as const,
    })),
  );
  await submitForReview(lesson.id, GENERATOR_VERSION);
  console.log(`  OK ${catalogueCode}: ${result.exercises.length} exercises generated, validated, and submitted for review`);
}

async function main() {
  const codes = process.argv.slice(2);
  if (codes.length === 0) {
    console.error("Usage: run-equation-steps-batch.ts CODE1 CODE2 ...");
    process.exit(1);
  }

  console.log(`Processing a controlled batch of ${codes.length} lesson(s): ${codes.join(", ")}\n`);
  for (const code of codes) {
    await processLesson(code);
  }

  console.log("\n--- Pipeline status (Lineære ligninger, HF-MAT-C-05-*) ---");
  const report = await getPipelineStatusReport("HF-MAT-C-05-");
  console.log(JSON.stringify(report, null, 2));
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
