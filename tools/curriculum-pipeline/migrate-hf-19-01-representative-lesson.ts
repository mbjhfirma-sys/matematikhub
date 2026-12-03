/**
 * Tenth and final representative lesson for the "PLATFORM-WIDE
 * EDUCATIONAL EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix
 * the generic structured_task architecture" priority — statistics and
 * probability (HF-MAT-C-19-01, "Hvad er statistik?").
 *
 * A fourth distinct starting shape: confirmed directly, this lesson has
 * NO extracted `ExerciseLessonContext` file at all (unlike every earlier
 * representative lesson) — so there is no registered teaching activity
 * and no exercise family to reuse or replace anything with. "Udforsk" is
 * the SAME "mislabeled, not actually exploratory" case found for
 * HF-MAT-C-04-03's algebra lesson — a plain graded exact-answer task,
 * identical in shape to "Løst eksempel"/"Guidet øvelse"/every
 * "Selvstændig opgave" — deliberately left untouched for the same reason
 * (renaming without building real exploration behind it would satisfy
 * nothing). "Guidet øvelse" and the 6 "Selvstændig opgave" blocks were
 * checked directly and found genuinely fine (legitimate dataset
 * variations of the same real task), so also left unchanged.
 *
 * Without a lesson-context file to draw from, the worked example and
 * reasoning check are built directly from the EXACT dataset already
 * stored in this lesson's own "Løst eksempel" block (4, 2, 9, 4, 12, 5,
 * 3 minutes' wait time) — real content already present, not invented —
 * targeting a genuine statistics misconception the structured_task
 * never addressed: that the mean, unlike the min/max, is a CALCULATED
 * summary value that need not be a whole number or match any actual
 * observation.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-19-01-representative-lesson.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-19-01";

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const workedExample = blocks.find((b) => b.titleDa === "Løst eksempel");
  if (!workedExample) {
    throw new Error(`${CATALOGUE_CODE} has no "Løst eksempel" block — unexpected shape, refusing to proceed on an assumption`);
  }
  const alreadyHasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");
  if (alreadyHasReasoningCheck) {
    throw new Error(`${CATALOGUE_CODE} already has a "Forstå hvorfor" block — refusing to assume this is still the pre-fix shape`);
  }

  console.log(`${CATALOGUE_CODE}: worked example -> real worked_example; adding 1 reasoning block. "Udforsk", "Guidet øvelse" and the 6 "Selvstændig opgave" blocks left unchanged (no lesson context or exercise family exist for this lesson).`);

  if (dryRun) {
    console.log("[dry-run] no rows written.");
    return;
  }

  await db
    .update(lessonContentBlocks)
    .set({
      blockType: "worked_example",
      content: {
        type: "worked_example",
        problemDa: "En klasse registrerer ventetiden (i minutter) for syv personer: 4, 2, 9, 4, 12, 5, 3. Beregn middelværdien, og forklar hvorfor den ikke behøver være et helt tal eller en af de observerede værdier.",
        bodyDa:
          "Middelværdien (gennemsnittet) findes ved at lægge alle observationerne sammen og dividere med antallet af observationer: (4 + 2 + 9 + 4 + 12 + 5 + 3) / 7 = 39/7 ≈ 5,57 minutter.\n\n" +
          "Bemærk, at 39/7 ikke er et helt tal, og at INGEN af de syv personer faktisk ventede 39/7 ≈ 5,57 minutter — middelværdien er et BEREGNET sammendrag af hele datasættet, ikke nødvendigvis en værdi, der faktisk forekommer i datasættet.\n\n" +
          "Mindste værdi (minimum) er 2, og største værdi (maximum) er 12 — disse er derimod altid faktiske observationer, i modsætning til middelværdien.",
      },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: "Middelværdien af et datasæt er 5,57. Betyder det, at mindst én af observationerne er 5,57?",
      options: [
        { id: "no-calculated-summary", textDa: "Nej — middelværdien er et beregnet gennemsnit og behøver ikke være en af de faktiske observationer", isCorrect: true },
        { id: "must-be-observation", textDa: "Ja, middelværdien skal altid være en af observationerne", isCorrect: false },
        { id: "odd-count-only", textDa: "Ja, men kun hvis datasættet har et ulige antal observationer", isCorrect: false },
      ],
      explanationDa:
        "Middelværdien (gennemsnittet) beregnes som summen af alle observationer divideret med deres antal. Det er en sammenfattende talværdi for HELE datasættet — den behøver hverken være et helt tal eller stemme med nogen af de faktiske observerede værdier. Minimum og maximum er derimod altid faktiske observationer fra datasættet.",
    },
    sortOrder: workedExample.sortOrder + 1,
    publicationStatus: "published",
  });

  console.log("Done.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
