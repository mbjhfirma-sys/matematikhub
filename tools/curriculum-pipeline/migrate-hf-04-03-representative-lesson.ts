/**
 * Fourth representative lesson for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — algebra (HF-MAT-C-04-03,
 * "Reduktion af algebraiske udtryk").
 *
 * Narrower scope than the first three representative lessons: NO
 * teaching activity exists yet for algebra (`algebra-basics.combine-
 * like-terms.v1` has no registered `TeachingActivityDefinition`), so
 * this lesson's "Udforsk" block is deliberately left UNTOUCHED — it is
 * itself a real, confirmed instance of the directive's own complaint
 * (a plain graded exact-answer task mislabeled "Udforsk," not an actual
 * free exploration), but fixing the LABEL without building the real
 * exploration behind it would be exactly the "merely rename a generic
 * form" anti-pattern the directive explicitly warns against. Recorded
 * as an honest gap in the ledger, not silently patched over here.
 *
 * "Guidet øvelse" is also left unchanged — checked directly, and (like
 * HF-MAT-C-02-02's and HF-MAT-C-03-01's) found to be a genuine, correctly
 * -scoped two-part reduction task, not a defect.
 *
 * What this script does:
 * 1. "Løst eksempel" -> real `worked_example`, built from the lesson's
 *    own manuscript (`workedExamples`), including the "2x+3y kan ikke
 *    samles til 5x" counter-example and the "check by substituting a
 *    value for x" verification method — neither of which any
 *    structured_task block covered.
 * 2. The 6 "Selvstændig opgave N" blocks are deleted — `algebra-basics.
 *    combine-like-terms.v1` is already registered, wired
 *    (`GeneratedExpressionExercise`) and approved, so its dynamic step
 *    already duplicates them.
 * 3. A new `knowledge_check` reasoning block targets the lesson's own
 *    named misconception directly (treating 3x+5 as reducible to 8x).
 *
 * No family code changes in this batch (same deliberate choice as the
 * fractions/powers batches) — `algebra-basics.combine-like-terms.v1` has
 * no misconception hook today, and this script does not add one, so
 * deleting the redundant blocks carries no staleness risk (confirmed via
 * the same `getFamilyApprovalStatus` gate the earlier migrations use).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-04-03-representative-lesson.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

const CATALOGUE_CODE = "HF-MAT-C-04-03";
const FAMILY_ID = "algebra-basics.combine-like-terms.v1";
const GENERATOR_VERSION = "algebra-reduce-v1";

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  registerAllFamilies();
  const familyStatus = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
  if (familyStatus !== "approved") {
    throw new Error(`refusing to delete the redundant blocks: ${FAMILY_ID}@${GENERATOR_VERSION} is "${familyStatus}", not "approved" — its dynamic step would not appear`);
  }

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));

  const workedExample = blocks.find((b) => b.titleDa === "Løst eksempel");
  const toDelete = blocks.filter((b) => /^Selvstændig opgave \d+$/.test(b.titleDa ?? ""));

  if (!workedExample || toDelete.length !== 6) {
    throw new Error(`unexpected block shape for ${CATALOGUE_CODE}: workedExample=${!!workedExample} toDelete=${toDelete.length} (expected 6) — refusing to proceed on an assumption`);
  }

  const touchedIds = [workedExample.id, ...toDelete.map((b) => b.id)];
  const existingCompletions = await db.select().from(lessonContentBlockCompletions).where(inArray(lessonContentBlockCompletions.blockId, touchedIds));
  if (existingCompletions.length > 0) {
    throw new Error(`${existingCompletions.length} completion row(s) exist on blocks this script would delete/retype — refusing to touch real student history`);
  }

  console.log(`${CATALOGUE_CODE}: worked example -> real worked_example; deleting ${toDelete.length} redundant independent-practice blocks; adding 1 reasoning block. "Udforsk" and "Guidet øvelse" left unchanged.`);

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
        problemDa: "Reducér udtrykket 4x + 7 + 2x − 3, og forklar hvorfor 2x + 3y ikke kan samles til 5x.",
        bodyDa:
          "Man kan kun samle ENS led — led med samme bogstav i samme potens. I 4x + 7 + 2x − 3 er 4x og 2x ens led (begge har x¹), og 7 og −3 er begge konstanter: 4x + 7 + 2x − 3 = (4x + 2x) + (7 − 3) = 6x + 4.\n\n" +
          "Men 2x og 3y er IKKE ens led — de har forskellige bogstaver — så 2x + 3y kan ikke samles til 5x. Et x-led og et konstant led (fx 3x + 5) kan af samme grund heller ikke samles: de er forskellige slags led.\n\n" +
          "Man kan kontrollere en reduktion ved at indsætte en talværdi for x. Fx giver 2x² + 5x − 3x² + x − 4 = −x² + 6x − 4 samme resultat i begge udtryk, når man sætter x = 2 (begge giver 4).",
      },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: "Kan 3x + 5 reduceres til 8x?",
      options: [
        { id: "no-different-terms", textDa: "Nej — 3x og 5 er ikke ens led (3x har variablen x, 5 er en konstant)", isCorrect: true },
        { id: "yes", textDa: "Ja, 3x + 5 = 8x", isCorrect: false },
        { id: "conditionally", textDa: "Ja, men kun hvis x = 1", isCorrect: false },
      ],
      explanationDa:
        "3x og 5 er forskellige slags led: 3x har variabeldelen x, mens 5 er en konstant uden nogen variabel. Kun led med samme variabel(-del) kan samles til ét led. 3x + 5 er allerede reduceret så meget som muligt.",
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
