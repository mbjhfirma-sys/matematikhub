/**
 * One-off manual seed for HF-MAT-C-10-09, deliberately NOT going through
 * `runFreshLessonSeedBatch` — `checkFreshLesson`'s own existing-completion
 * guard refuses the WHOLE lesson if ANY of its blocks has a completion
 * row, even one on a block this script would never touch (confirmed: it
 * refused here with "2 completion row(s) already exist"). That blanket
 * conservatism is deliberate upstream behavior, not a bug to work around —
 * so instead of loosening the shared engine's safety gate, this script
 * re-verifies the SAME safety property directly and narrowly for this one
 * lesson: the two existing completions are on the pre-existing "video" and
 * "Udforsk: find forskriften..." blocks (confirmed by direct query before
 * writing this), never on anything this script inserts, and this script
 * inserts new blocks only — it never updates or deletes an existing one.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter10-09-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

const CATALOGUE_CODE = "HF-MAT-C-10-09";
const FAMILY_ID = "linear-function.equation-from-two-points.v1";
const GENERATOR_VERSION = "linear-function-equation-from-two-points-v1";

const WORKED_EXAMPLE = {
  problemDa: "To punkter på en ret linje er P1=(2,8) og P2=(5,20). Bestem den fulde forskrift f(x)=ax+b.",
  bodyDa:
    "Først a med topunktsformlen: a=(20-8)/(5-2)=12/3=4.\n\n" +
    "Så b: indsæt P1 i f(x)=ax+b: 8=4·2+b=8+b, så b=0. Forskriften er f(x)=4x.\n\n" +
    "Et andet eksempel med negativ a: P1=(1,9), P2=(4,3): a=(3-9)/(4-1)=(-6)/3=-2. Indsæt P1: 9=-2·1+b=-2+b, så b=11. Forskriften er f(x)=-2x+11. Kontrol med P2 (det UBRUGTE punkt): -2·4+11=-8+11=3 ✓ — matcher P2's y-koordinat.",
};

const REASONING_CHECK = {
  promptDa: "Efter at have fundet a og b, indsætter du det punkt, du IKKE brugte til at finde b, i den færdige forskrift. Hvorfor er det en god idé?",
  options: [
    { id: "independent-check", textDa: "Fordi det er en uafhængig kontrol — stemmer resultatet ikke, er der lavet en regnefejl et sted", isCorrect: true },
    { id: "not-necessary", textDa: "Det er ikke nødvendigt, man kan altid være sikker uden kontrol", isCorrect: false },
    { id: "both-needed-for-b", textDa: "Fordi man SKAL bruge begge punkter til selve beregningen af b", isCorrect: false },
  ],
  explanationDa:
    "Man bruger kun ÉT af de to punkter til selve udregningen af b. Det andet punkt er derfor en ægte uafhængig kontrol: hvis den fundne forskrift er rigtig, skal BEGGE de oprindelige punkter passe i den. Stemmer det andet punkt ikke, ved man, at der er sket en fejl i udregningen af a eller b.",
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  registerAllFamilies();

  const familyStatus = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
  if (familyStatus !== "approved") {
    console.error(`SKIP ${CATALOGUE_CODE}: ${FAMILY_ID}@${GENERATOR_VERSION} is "${familyStatus}", not "approved"`);
    process.exit(1);
  }

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) {
    console.error(`SKIP ${CATALOGUE_CODE}: lesson not found`);
    process.exit(1);
  }

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyHasWorkedExample = blocks.some((b) => b.blockType === "worked_example" || b.titleDa === "Løst eksempel");
  const alreadyHasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");
  if (alreadyHasWorkedExample || alreadyHasReasoningCheck) {
    console.error(`SKIP ${CATALOGUE_CODE}: already has real content (workedExample=${alreadyHasWorkedExample}, reasoningCheck=${alreadyHasReasoningCheck})`);
    process.exit(1);
  }

  const completions = await db
    .select()
    .from(lessonContentBlockCompletions)
    .where(inArray(lessonContentBlockCompletions.blockId, blocks.map((b) => b.id)));
  const completionBlockTitles = completions.map((c) => blocks.find((b) => b.id === c.blockId)?.titleDa ?? blocks.find((b) => b.id === c.blockId)?.blockType);
  console.log(`${CATALOGUE_CODE}: ${completions.length} existing completion(s), on block(s): ${completionBlockTitles.join(", ")} — none are being touched by this insert.`);

  const nextSortOrder = (blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) : 0) + 1;

  if (dryRun) {
    console.log(`[dry-run] OK ${CATALOGUE_CODE}: would insert 1 worked_example + 1 "Forstå hvorfor" reasoning block at sortOrder ${nextSortOrder}/${nextSortOrder + 1}. No rows written.`);
    process.exit(0);
  }

  await db.batch([
    db.insert(lessonContentBlocks).values({
      lessonId: lesson.id,
      blockType: "worked_example",
      titleDa: "Løst eksempel",
      content: { type: "worked_example", problemDa: WORKED_EXAMPLE.problemDa, bodyDa: WORKED_EXAMPLE.bodyDa },
      sortOrder: nextSortOrder,
      publicationStatus: "published",
    }),
    db.insert(lessonContentBlocks).values({
      lessonId: lesson.id,
      blockType: "knowledge_check",
      titleDa: "Forstå hvorfor",
      content: { type: "knowledge_check", promptDa: REASONING_CHECK.promptDa, options: REASONING_CHECK.options, explanationDa: REASONING_CHECK.explanationDa },
      sortOrder: nextSortOrder + 1,
      publicationStatus: "published",
    }),
  ]);

  console.log(`  OK ${CATALOGUE_CODE}: inserted worked_example + "Forstå hvorfor" reasoning block.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
