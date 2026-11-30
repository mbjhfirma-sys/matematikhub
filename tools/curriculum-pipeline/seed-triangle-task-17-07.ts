/**
 * Seeds HF-MAT-C-17-07 ("Sinus i en retvinklet trekant") with two
 * triangle_task exercises — Triangle Explorer's reference implementation:
 * identify which role the unknown side plays (opposite/adjacent/
 * hypotenuse), pick the trig relationship that connects it to the known
 * side, then calculate its length — matching the lesson's own læringsmål
 * verbatim ("identificere de relevante sider og anvende sinus til at
 * opstille en ligning for en ukendt sidelængde").
 *
 * Both scenarios are the lesson's own manuscript, not invented:
 *  - angle A=30°, hypotenuse c=10cm -> a=5cm is the manuscript's main
 *    worked example ("Siden a er derfor fem centimeter").
 *  - angle A=30°, hypotenuse c=12cm -> a=6cm is the manuscript's own
 *    self-check prompt ("Prøv selv med en hypotenuse på tolv centimeter
 *    og en vinkel på 30 grader. Vi ganger tolv med en halv og får seks
 *    centimeter.").
 *
 * This lesson currently has only its video block (confirmed by querying
 * lesson_content_blocks directly) — no prior package-derived content to
 * reconcile with here, unlike 05-06.
 */
import { eq, and, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, type InteractiveExerciseContent } from "../../src/lib/db/schema";
import { validateInteractiveExerciseContent } from "../../src/lib/curriculum-pipeline/validate";

const CATALOGUE_CODE = "HF-MAT-C-17-07";

const EXERCISES: { titleDa: string; content: InteractiveExerciseContent }[] = [
  {
    titleDa: "Udforsk: find siden a med sinus",
    content: {
      type: "interactive_exercise",
      kind: "triangle_task",
      promptDa: "Identificér siden, vælg den rigtige trigonometriske relation, og beregn den ukendte sidelængde.",
      rightAngleVertex: "C",
      givenAngleVertex: "A",
      givenAngleDegrees: 30,
      knownSideRole: "hypotenuse",
      knownSideValue: 10,
      unknownSideRole: "opposite",
      hintDa:
        "Start med at afgøre, om den ukendte side rører ved den opgivne vinkel (og om den er hypotenusen). Vælg derefter sin, cos eller tan efter hvilke to sider du kender og søger.",
    },
  },
  {
    titleDa: "Prøv selv: en større hypotenuse",
    content: {
      type: "interactive_exercise",
      kind: "triangle_task",
      promptDa: "Samme fremgangsmåde som før — men nu med en anden hypotenuse. Identificér, vælg relationen, og beregn.",
      rightAngleVertex: "C",
      givenAngleVertex: "A",
      givenAngleDegrees: 30,
      knownSideRole: "hypotenuse",
      knownSideValue: 12,
      unknownSideRole: "opposite",
      hintDa: "Forholdet mellem siderne ændrer sig ikke, selv om trekanten bliver større — kun selve længderne gør.",
    },
  },
];

async function main() {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found — run the HF-C import first.`);

  const allIssues: string[] = [];
  for (const ex of EXERCISES) {
    const result = validateInteractiveExerciseContent(ex.content);
    if (!result.valid) allIssues.push(...result.issues.map((i) => `${ex.titleDa} — ${i.field}: ${i.message}`));
  }
  if (allIssues.length > 0) {
    console.error("VALIDATION FAILED, nothing seeded:");
    for (const issue of allIssues) console.error(`  - ${issue}`);
    process.exit(1);
  }
  console.log("Both exercises passed the deterministic validation gate (including triangle_task's solvability check).");

  // Scoped to this script's own content.kind, not the whole block type —
  // this lesson has no other interactive_exercise content yet, but a
  // narrower resync is the safer default (see import-package-lesson.ts's
  // own reconciliation rule: never delete content this script didn't
  // itself produce).
  const existing = await db
    .select({ id: lessonContentBlocks.id, content: lessonContentBlocks.content })
    .from(lessonContentBlocks)
    .where(and(eq(lessonContentBlocks.lessonId, lesson.id), inArray(lessonContentBlocks.blockType, ["interactive_exercise"])));
  const ownIds = existing.filter((b) => (b.content as { kind?: string }).kind === "triangle_task").map((b) => b.id);
  if (ownIds.length > 0) {
    await db.delete(lessonContentBlocks).where(inArray(lessonContentBlocks.id, ownIds));
  }

  const remaining = await db
    .select({ sortOrder: lessonContentBlocks.sortOrder })
    .from(lessonContentBlocks)
    .where(eq(lessonContentBlocks.lessonId, lesson.id));
  const maxSortOrder = remaining.length ? Math.max(...remaining.map((r) => r.sortOrder)) : 0;

  await db.insert(lessonContentBlocks).values(
    EXERCISES.map((ex, i) => ({
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: ex.titleDa,
      content: ex.content,
      sortOrder: maxSortOrder + i + 1,
      publicationStatus: "published" as const,
    })),
  );

  console.log(`${CATALOGUE_CODE}: seeded and published ${EXERCISES.length} triangle_task exercises.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
