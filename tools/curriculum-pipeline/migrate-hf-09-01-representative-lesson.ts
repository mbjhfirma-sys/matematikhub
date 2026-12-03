/**
 * Eighth representative lesson for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — functions and graphs
 * (HF-MAT-C-09-01, "Hvad er en funktion?"). Same asymmetric shape as
 * HF-MAT-C-05-03: the teaching activity (`function-machine.explore.v1`)
 * is registered and wired, but confirmed directly that NO exercise
 * family exists for this specific lesson (the chapter's real families —
 * `function-evaluate.ts`, `function-table.ts`, etc. — all support LATER
 * lessons, HF-MAT-C-09-03/05/06/10, not this one). "Udforsk" is deleted
 * (safe regardless of any family's state); "Guidet øvelse" and the 6
 * "Selvstændig opgave" blocks are left unchanged (checked directly, and
 * genuinely fine — real point-plotting tasks, not a defect; no family to
 * replace them with anyway).
 *
 * The worked example and reasoning check both target the lesson's own
 * central, precisely-stated distinction: a function may give the SAME
 * output to DIFFERENT inputs (fine), but may never give DIFFERENT
 * outputs to the SAME input (not a function) — the manuscript's own
 * "gang med sig selv" (x², where 2 and -2 both give 4) and "pil-diagram
 * med to output fra samme input" examples.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-09-01-representative-lesson.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-09-01";

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));

  const workedExample = blocks.find((b) => b.titleDa === "Løst eksempel");
  const toDelete = blocks.filter((b) => b.titleDa === "Udforsk");

  if (!workedExample || toDelete.length !== 1) {
    throw new Error(`unexpected block shape for ${CATALOGUE_CODE}: workedExample=${!!workedExample} toDelete=${toDelete.length} (expected 1) — refusing to proceed on an assumption`);
  }

  const touchedIds = [workedExample.id, ...toDelete.map((b) => b.id)];
  const existingCompletions = await db.select().from(lessonContentBlockCompletions).where(inArray(lessonContentBlockCompletions.blockId, touchedIds));
  if (existingCompletions.length > 0) {
    throw new Error(`${existingCompletions.length} completion row(s) exist on blocks this script would delete/retype — refusing to touch real student history`);
  }

  console.log(`${CATALOGUE_CODE}: worked example -> real worked_example; deleting the redundant "Udforsk" block; adding 1 reasoning block. "Guidet øvelse" and the 6 "Selvstændig opgave" blocks left unchanged (no exercise family registered for this lesson).`);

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
        problemDa: "Er 'gang med sig selv' en funktion? Undersøg, hvad input 2 og input −2 giver.",
        bodyDa:
          "En funktion giver PRÆCIS ÉT output til hvert input — men forskellige input må godt give det SAMME output.\n\n" +
          "Maskinen 'gang med sig selv': input 2 giver output 4 (2 · 2 = 4), og input −2 giver OGSÅ output 4 ((−2) · (−2) = 4). Det er stadig en funktion! Det afgørende er kun, at hvert ENKELT input (2, og hver for sig −2) kun giver ét output — ikke at forskellige input skal give forskellige output.\n\n" +
          "Modsat: et pil-diagram, hvor input 3 har pile til BÅDE 6 og 8, er IKKE en funktion — her har ÉT input (3) to forskellige output, og det er netop det, en funktion ikke må.\n\n" +
          "Et tredje eksempel: maskinen 'gang med 2, læg 3 til' giver f(4) = 11, og det samme uanset hvor mange gange man sender 4 ind — en funktion skal give samme svar hver gang for samme input.",
      },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: "Input 5 og input −5 giver begge output 25 i en bestemt funktion. Er det et problem?",
      options: [
        { id: "no-problem", textDa: "Nej — en funktion må godt give samme output til forskellige input, så længe hvert input kun har ét output", isCorrect: true },
        { id: "must-differ", textDa: "Ja — forskellige input skal altid give forskellige output", isCorrect: false },
        { id: "only-negative", textDa: "Ja, men kun fordi et af input er negativt", isCorrect: false },
      ],
      explanationDa:
        "En funktion kræver kun, at HVERT input giver præcis ét output — det er helt tilladt, at FORSKELLIGE input giver det samme output (fx x², hvor 5 og −5 begge giver 25). Det, der IKKE er tilladt, er, at SAMME input giver to forskellige output.",
    },
    sortOrder: workedExample.sortOrder + 1,
    publicationStatus: "published",
  });

  await db.delete(lessonContentBlocks).where(inArray(lessonContentBlocks.id, toDelete.map((b) => b.id)));

  console.log("Done.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
