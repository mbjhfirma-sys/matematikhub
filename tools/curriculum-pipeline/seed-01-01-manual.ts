/**
 * HF-MAT-C-01-01's own worked_example + "Forstå hvorfor" pair, inserted
 * separately from `seed-ch01-ch05-content-pairs.ts` because this one
 * lesson needed a deliberate, explicit exception rather than the generic
 * `processFreshLesson`/`FreshLessonSeed` mechanism: it already has 20
 * real student completion rows on its EXISTING blocks (video +
 * "Øvelse N" interactive_exercise), so `checkFreshLesson`'s own
 * "refuse any additive insert once real completions exist anywhere on
 * this lesson" guard correctly refused it (by design — see that pass's
 * own ledger entry).
 *
 * User-authorized exception, 2026-12-12: the two NEW blocks inserted
 * here start with zero completions of their own and this script never
 * reads, writes, or deletes anything on an EXISTING block or its
 * completions — purely additive, exactly like `processFreshLesson`,
 * just without that one specific (and in this case, overly cautious)
 * precondition. Every other safety check `checkFreshLesson` would have
 * made is still performed explicitly below:
 *   - the family must be "approved"
 *   - the lesson must not already have a worked_example or "Forstå
 *     hvorfor" block
 *   - the new blocks' sortOrder must come after every existing block's
 *
 * The worked example and reasoning check are the exact same content
 * already authored (and already proven to compile and validate) in
 * `seed-ch01-ch05-content-pairs.ts`'s HF-MAT-C-01-01 entry.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-01-01-manual.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

const CATALOGUE_CODE = "HF-MAT-C-01-01";
const FAMILY_ID = "number-sets.classify.v1";
const GENERATOR_VERSION = "number-sets-classify-v1";

const WORKED_EXAMPLE = {
  problemDa:
    "Afgør, hvilken den MINDSTE talmængde hvert af følgende tal hører til, og begrund hver gang: 5, −3, 0,75 og √9.",
  bodyDa:
    "5 er et af de tal, vi tæller med (1, 2, 3, …), så det er naturligt — og dermed automatisk også helt, rationalt og reelt, da talmængderne ligger indeni hinanden som cirkler.\n\n" +
    "−3 er ikke naturligt (det er negativt), men det er et helt tal. Det kan også skrives som brøken −3/1, så det er samtidig rationalt.\n\n" +
    "0,75 kan skrives som brøken 3/4 — et helt tal delt med et helt tal (nævneren ikke nul) — så det er rationalt. Det er IKKE et helt tal, fordi det har en decimaldel, der ikke går op.\n\n" +
    "√9 ser ud, som om det burde være irrationalt, fordi der står et rodtegn. Men √9 = 3, fordi 3 · 3 = 9 — og 3 er naturligt. Det er VÆRDIEN af tallet, der afgør talmængden, ikke om der står et rodtegn i udtrykket.",
};

const REASONING_CHECK = {
  promptDa:
    "√9 er naturligt, selvom der står et kvadratrodstegn i udtrykket. Hvorfor gør rodtegnet ikke √9 til et irrationalt tal?",
  options: [
    {
      id: "value-decides-not-notation",
      textDa: "Fordi det er tallets VÆRDI, der afgør talmængden — og √9 har værdien 3, som er naturligt. Et rodtegn gør kun et tal irrationalt, hvis den udregnede værdi selv er irrational",
      isCorrect: true,
    },
    { id: "root-signs-always-rational", textDa: "Fordi et kvadratrodstegn af et helt tal altid giver et rationalt tal", isCorrect: false },
    { id: "nine-is-special", textDa: "Fordi 9 er et særligt tal, der er undtaget fra reglen om rodtegn og irrationale tal", isCorrect: false },
  ],
  explanationDa:
    "Et tal hører til en talmængde på baggrund af, hvad det ER VÆRD — ikke hvordan det er skrevet. √9 er bare en anden måde at skrive tallet 3 på, og 3 er naturligt. Modsat er √2 irrationalt, fordi værdien af √2 (≈1,414…) selv er irrational — der findes ingen to hele tal, der kan danne den som en brøk. Reglen 'rodtegn ⇒ irrationalt' er altså forkert i begge retninger: nogle rodtegn giver pæne hele tal (√9, √16, √25, …), og man skal altid regne værdien ud først.",
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  registerAllFamilies();

  const familyStatus = await getFamilyApprovalStatus(FAMILY_ID, GENERATOR_VERSION);
  if (familyStatus !== "approved") {
    console.error(`Refusing: ${FAMILY_ID}@${GENERATOR_VERSION} is "${familyStatus}", not "approved".`);
    process.exit(1);
  }

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) {
    console.error(`Refusing: lesson ${CATALOGUE_CODE} not found.`);
    process.exit(1);
  }

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyHasWorkedExample = blocks.some((b) => b.blockType === "worked_example" || b.titleDa === "Løst eksempel");
  const alreadyHasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");
  if (alreadyHasWorkedExample || alreadyHasReasoningCheck) {
    console.error(`Refusing: already has real content (workedExample=${alreadyHasWorkedExample}, reasoningCheck=${alreadyHasReasoningCheck}).`);
    process.exit(1);
  }

  const nextSortOrder = (blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) : 0) + 1;

  console.log(`${CATALOGUE_CODE}: ${blocks.length} existing block(s), none touched by this script. Would insert 2 new blocks at sortOrder ${nextSortOrder} and ${nextSortOrder + 1}.`);

  if (dryRun) {
    console.log("[dry-run] No rows written.");
    return;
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
      content: {
        type: "knowledge_check",
        promptDa: REASONING_CHECK.promptDa,
        options: REASONING_CHECK.options,
        explanationDa: REASONING_CHECK.explanationDa,
      },
      sortOrder: nextSortOrder + 1,
      publicationStatus: "published",
    }),
  ]);

  console.log(`${CATALOGUE_CODE}: inserted worked_example + "Forstå hvorfor" reasoning block.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
