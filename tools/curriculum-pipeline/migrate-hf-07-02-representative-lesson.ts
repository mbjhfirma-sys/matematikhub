/**
 * Sixth representative lesson for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — percentages (HF-MAT-C-07-02,
 * "Beregning af en procentdel"). Mirrors HF-MAT-C-02-02/HF-MAT-C-03-01:
 * both `percentage-bar.part-whole.v1` (teaching activity) and
 * `percentage-calculate.of-quantity.v1` (dynamic family) were already
 * registered and approved before this pass.
 *
 * `percentage-calculate.of-quantity.v1` ALREADY has a
 * `buildMisconceptionFeedbackDa` hook (forgot to divide by 100 / divided
 * by 10 instead) — this script does not touch it. The new reasoning
 * `knowledge_check` below targets a genuinely DIFFERENT misconception the
 * manuscript names explicitly: confusing the rabat/procentdel amount
 * itself with the resulting NEW total (helhed minus rabat) — not
 * duplicating the family's own existing hook.
 *
 * "Guidet øvelse" was checked directly and found to already ask for the
 * rabat amount AND the new price as two separate fields — a genuinely
 * correct distinction, not the confusion the reasoning check targets —
 * so it is left unchanged, same discipline as every representative
 * lesson so far.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-07-02-representative-lesson.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

const CATALOGUE_CODE = "HF-MAT-C-07-02";
const FAMILY_ID = "percentage-calculate.of-quantity.v1";
const GENERATOR_VERSION = "percentage-calculate-of-quantity-v1";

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
        problemDa: "Beregn 20 % af 500 kr. på to måder — med bjælkemodellen og med den generelle metode — og forklar forskellen mellem et rabatbeløb og den nye pris.",
        bodyDa:
          "Bjælkemodel: 20 % er en 'pæn' andel — del helheden i 5 lige store dele (hver del er 100 % ÷ 5 = 20 %). 500 kr ÷ 5 = 100 kr. 20 % af 500 kr er altså 100 kr.\n\n" +
          "Generel metode: omregn procenten til decimaltal og multiplicer med helheden: 20 % = 0,20, så 0,20 · 500 kr = 100 kr — samme svar som bjælkemodellen.\n\n" +
          "For en procentdel, der ikke er 'pæn' (fx 15 %), kan man dekomponere: 15 % = 10 % + 5 %. Af 240 elever: 10 % = 24 elever, 5 % = 12 elever, i alt 36 elever.\n\n" +
          "Pas på forskellen mellem rabatbeløbet og den NYE pris: hvis en vare til 350 kr. får 12 % rabat, er rabatbeløbet 12 % af 350 kr = 42 kr — men den nye pris er 350 kr − 42 kr = 308 kr, IKKE 42 kr. Rabatbeløbet er selve procentdelen; den nye pris er helheden minus den procentdel.",
      },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: "En vare koster 350 kr. og får 12 % rabat. Hvad er den NYE pris?",
      options: [
        { id: "new-price", textDa: "308 kr. — helheden (350 kr.) minus rabatbeløbet (42 kr.)", isCorrect: true },
        { id: "discount-amount", textDa: "42 kr. — det er rabatbeløbet", isCorrect: false },
        { id: "unchanged", textDa: "350 kr. — prisen ændres først, når rabatten lægges til", isCorrect: false },
      ],
      explanationDa:
        "Rabatbeløbet er selve procentdelen: 12 % af 350 kr = 0,12 · 350 = 42 kr. Men det er IKKE den nye pris! Den nye pris er den oprindelige pris MINUS rabatbeløbet: 350 kr − 42 kr = 308 kr. Det er let at forveksle rabatbeløbet med den nye pris, men de er to forskellige tal.",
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
