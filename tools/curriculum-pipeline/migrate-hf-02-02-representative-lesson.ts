/**
 * Second representative lesson for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — fractions (HF-MAT-C-02-02,
 * "Forkortelse og forlængelse af brøker"), mirroring the HF-MAT-C-01-02
 * pattern established for number-line arithmetic.
 *
 * Unlike HF-MAT-C-01-02, this lesson's "Guidet øvelse" prompt is left
 * UNCHANGED: investigation found no real defect in it (a genuine two-
 * part "forkort one fraction, forlæng another" task — both operations
 * are this lesson's own stated dual objective, not an unmotivated bolt-
 * on comparison the way HF-MAT-C-01-02's was). Not every structured_task
 * prompt is broken; this one isn't, so it isn't rewritten — per CLAUDE.md's
 * "fix what needs fixing, leave working things alone."
 *
 * Deliberately does NOT add a `buildMisconceptionFeedbackDa` hook to
 * `fraction-simplify.reduce.v1` in this same pass — HF-MAT-C-01-02's own
 * batch confirmed that doing so legitimately marks an already-approved
 * family "stale" (a real, correct consequence, not a bug), which would
 * require either immediately re-approving through the real Exercise
 * Studio UI or restoring a temporary bridge. Keeping this migration free
 * of any family-code change means deleting the redundant blocks below
 * carries NO staleness risk: `fraction-simplify.reduce.v1` is untouched,
 * so its existing, already-approved dynamic step keeps working exactly
 * as it does today, confirmed via `getFamilyApprovalStatus` before this
 * script proceeds, not assumed.
 *
 * What this script does:
 * 1. "Løst eksempel" -> real `worked_example` content, built from the
 *    lesson's own manuscript (its `workedExamples`' explicit counter-
 *    example — "kun at dividere tælleren i 2/4 giver 1/4" — is reused
 *    verbatim as the worked example's own cautionary note, not
 *    paraphrased).
 * 2. "Udforsk" and all 6 "Selvstændig opgave N" blocks are DELETED —
 *    `fraction-equivalence.explore.v1` (teaching_explore) and
 *    `fraction-simplify.reduce.v1` (generated_practice) are both ALREADY
 *    registered, wired and approved, so `getDynamicActivityStepBlocks`
 *    already synthesizes both roles automatically; the generic blocks
 *    duplicate them, not supplement them.
 * 3. A new `knowledge_check` reasoning block targets the manuscript's own
 *    named misconception directly (only dividing the numerator).
 *
 * Safety: re-verifies, every run, that (a) none of the touched blocks has
 * any `lesson_content_block_completions` row, and (b)
 * `fraction-simplify.reduce.v1` is currently "approved" (not "stale" or
 * "unreviewed") before deleting the blocks its dynamic step replaces —
 * if either check fails, the script refuses rather than guessing.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-02-02-representative-lesson.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

const CATALOGUE_CODE = "HF-MAT-C-02-02";
const FAMILY_ID = "fraction-simplify.reduce.v1";
const GENERATOR_VERSION = "fraction-simplify-v1";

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
  const toDelete = blocks.filter((b) => b.titleDa === "Udforsk" || /^Selvstændig opgave \d+$/.test(b.titleDa ?? ""));

  if (!workedExample || toDelete.length !== 7) {
    throw new Error(`unexpected block shape for ${CATALOGUE_CODE}: workedExample=${!!workedExample} toDelete=${toDelete.length} (expected 7) — refusing to proceed on an assumption`);
  }

  const touchedIds = [workedExample.id, ...toDelete.map((b) => b.id)];
  const existingCompletions = await db.select().from(lessonContentBlockCompletions).where(inArray(lessonContentBlockCompletions.blockId, touchedIds));
  if (existingCompletions.length > 0) {
    throw new Error(`${existingCompletions.length} completion row(s) exist on blocks this script would delete/retype — refusing to touch real student history`);
  }

  console.log(`${CATALOGUE_CODE}: worked example -> real worked_example; deleting ${toDelete.length} redundant blocks; adding 1 reasoning block.`);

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
        problemDa: "Forkort brøken 2/4 så meget som muligt, og forklar hvorfor 2/4 = 1/2.",
        bodyDa:
          "For at forkorte en brøk skal tæller og nævner divideres med det SAMME tal. 2/4 har fælles divisor 2: 2 ÷ 2 = 1 og 4 ÷ 2 = 2, så 2/4 = 1/2.\n\n" +
          "Pas på: hvis man kun dividerer tælleren (2 ÷ 2 = 1, men nævneren står stadig på 4), får man 1/4 — og 1/4 er IKKE det samme tal som 2/4 (0,25 mod 0,5). Man skal altid ændre tæller og nævner med samme faktor, ellers ændres brøkens værdi.\n\n" +
          "Man kan også forkorte i flere trin og nå samme resultat: 42/56 → 21/28 (divideret med 2) → 3/4 (divideret med 7) — samme som at dividere med 14 på én gang.",
      },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: "Du forkorter 2/4 ved kun at dividere tælleren med 2, så du får 1/4. Hvad er problemet?",
      options: [
        { id: "both-terms", textDa: "1/4 er ikke det samme som 2/4 — man skal dividere tæller OG nævner med samme tal", isCorrect: true },
        { id: "no-problem", textDa: "Der er intet problem, 1/4 er en gyldig forkortelse af 2/4", isCorrect: false },
        { id: "wrong-operation", textDa: "Problemet er, at man skal gange i stedet for at dividere", isCorrect: false },
      ],
      explanationDa:
        "At forkorte betyder at dividere tæller OG nævner med det samme tal, så brøkens værdi ikke ændres. Hvis man kun dividerer tælleren, ændres forholdet mellem tæller og nævner, og brøkens værdi ændres: 2/4 = 0,5, men 1/4 = 0,25 — det er to forskellige tal.",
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
