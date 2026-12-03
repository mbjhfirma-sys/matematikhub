/**
 * Third representative lesson for the "PLATFORM-WIDE EDUCATIONAL
 * EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix the generic
 * structured_task architecture" priority — powers and roots
 * (HF-MAT-C-03-01, "Hvad er en potens?"), mirroring the HF-MAT-C-02-02
 * pattern (no family-code change, no staleness risk).
 *
 * `power-meaning.evaluate.v1` already had a registered teaching activity
 * (`power-explore.repeated-multiplication.v1` — the same activity this
 * session already gave genuine step-by-step playback animation to, in
 * an earlier batch), an approved dynamic family, AND an existing
 * `buildMisconceptionFeedbackDa` hook (the "multiplied grundtal·eksponent
 * instead of exponentiating" mistake) — so this lesson needed the least
 * new infrastructure of the three representative lessons so far. "Løst
 * eksempel"/"Guidet øvelse"/"Udforsk"'s stored structured_task content
 * was checked directly and found NOT confusingly worded (a genuine
 * "compute a^n and also n^a" task, matching the manuscript's own "grundtal
 * og eksponent kan ikke ombyttes" point) — "Guidet øvelse" is left
 * unchanged for the same reason HF-MAT-C-02-02's was.
 *
 * The worked example adds real content the structured_task blocks never
 * covered: the manuscript's own sign-rule distinction, (−3)^2 = 9 vs
 * −3^2 = −9 — a second, genuinely different misconception from the one
 * the family's existing hook already covers, targeted here by the new
 * reasoning `knowledge_check` instead of a new family-code hook
 * (deliberately, to avoid the content-hash staleness consequence).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-03-01-representative-lesson.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

const CATALOGUE_CODE = "HF-MAT-C-03-01";
const FAMILY_ID = "power-meaning.evaluate.v1";
const GENERATOR_VERSION = "power-meaning-v1";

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
        problemDa: "Udregn 2^4, og forklar hvorfor det ikke er det samme som 2 · 4.",
        bodyDa:
          "En potens er en kort skrivemåde for gentagen multiplikation: 2^4 betyder at grundtallet 2 ganges med sig selv 4 gange: 2^4 = 2 · 2 · 2 · 2 = 16.\n\n" +
          "Det er NOT det samme som 2 · 4 = 8 — i en potens ganges grundtallet med SIG SELV eksponenten antal gange, ikke med eksponenten selv.\n\n" +
          "Potenser kan også ses geometrisk: 3^2 = 9 er arealet af et kvadrat med sidelængde 3, og 3^3 = 27 er rumfanget af en terning med sidelængde 3.\n\n" +
          "Pas på fortegnet: (−3)^2 = 9, fordi parentesen gør, at minusset hører til grundtallet, som så ganges med sig selv to gange: (−3) · (−3) = 9. Men −3^2 = −9, fordi minusset her IKKE er en del af grundtallet — kun 3 ophøjes i anden (3^2 = 9), og minusset sættes først til bagefter: −(3^2) = −9.",
      },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: "Hvad er −3^2?",
      options: [
        { id: "minus-nine", textDa: "−9 — minusset hører ikke til grundtallet uden parentes, så kun 3 ophøjes i anden", isCorrect: true },
        { id: "nine", textDa: "9 — ligesom (−3)^2", isCorrect: false },
        { id: "six", textDa: "−6 — man skal gange −3 med eksponenten 2", isCorrect: false },
      ],
      explanationDa:
        "Uden parentes hører minusset ikke til grundtallet: −3^2 betyder −(3^2) = −(9) = −9. Det er kun MED parentes, (−3)^2, at minusset bliver en del af det, der ophøjes: (−3)^2 = (−3) · (−3) = 9. De to udtryk ser næsten ens ud, men giver forskellige svar.",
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
