/**
 * One-off manual seed for HF-MAT-C-09-02 — deliberately NOT going through
 * `runFreshLessonSeedBatch`. That function requires the seed's `familyId`
 * to resolve to an APPROVED dynamic exercise family (`getFamilyApprovalStatus`),
 * but this lesson's own `compatibleFamilyIds` names "function-machine.
 * explore.v1" — confirmed by direct inspection to be a registered TEACHING
 * ACTIVITY (`src/lib/teaching/activities/function-machine.ts`), not an
 * exercise family at all. HF-MAT-C-09-01 (the previous lesson, "what is a
 * function") already follows exactly this same pattern — worked example +
 * reasoning check + the teaching-activity illustration, no dynamic
 * exercise family — and is already treated as complete. HF-MAT-C-09-02's
 * own actual ability ("identify independent/dependent variable, write a
 * simple y=a·x model") is this same kind of concept-introduction lesson,
 * not a numeric-drill one; forcing a new exercise family into existence
 * here would duplicate what the teaching activity + content already cover
 * (CLAUDE.md: reuse before creating, don't build for a case that doesn't
 * need it).
 *
 * Direct DB check before writing this (never assumed): HF-MAT-C-09-02 has
 * only a `video` block, zero completions — a plain insert.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter09-02-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-09-02";

const WORKED_EXAMPLE = {
  problemDa: "En sandwichbod sælger sandwich til 30 kr. stykket. Skriv en forskrift for prisen y som funktion af antal købte sandwich x, og angiv hvilken variabel der er uafhængig og hvilken der er afhængig.",
  bodyDa:
    "Her VÆLGER man selv, hvor mange sandwich man køber — det er x, den UAFHÆNGIGE variabel (input). Prisen y FØLGER AF dette valg via reglen 'gange med 30 kr.' — y er derfor den AFHÆNGIGE variabel (output): y=30·x.\n\n" +
    "For 4 sandwich: f(4)=30·4=120 kr. — bemærk at f(x) og y betegner samme størrelse, blot skrevet på to forskellige måder.\n\n" +
    "Et andet eksempel: en vandtank fyldes med 5 liter pr. minut, V(t)=5·t, hvor t (tiden, i minutter) er den uafhængige variabel, og V (vandmængden) er den afhængige — t vælges (eller observeres) først, og V følger derefter af reglen.",
};

const REASONING_CHECK = {
  promptDa: "I modellen V(t)=5·t for en vandtank, der fyldes, er t tiden i minutter. Er t den uafhængige eller den afhængige variabel?",
  options: [
    {
      id: "independent",
      textDa: "Den uafhængige — t er det input (tidspunktet), man vælger eller observerer FØRST, og vandmængden V følger derefter af reglen",
      isCorrect: true,
    },
    { id: "dependent-parenthesis", textDa: "Den afhængige, fordi t står i parentesen", isCorrect: false },
    { id: "cannot-tell", textDa: "Det kan ikke afgøres uden at kende den konkrete talværdi for t", isCorrect: false },
  ],
  explanationDa:
    "Den uafhængige variabel er altid det, man vælger eller kender FØRST — her tidspunktet t. Den afhængige variabel (her V) er den størrelse, der FØLGER af reglen, når t er valgt. At t 'står i parentesen' (V(t)) er faktisk netop NOTATIONEN for, at V afhænger af t — V(t) betyder 'V som funktion af t', dvs. t er input (uafhængig) og V er output (afhængig).",
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");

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
  if (completions.length > 0) {
    console.error(`SKIP ${CATALOGUE_CODE}: ${completions.length} existing completion(s) — refusing to touch real student history`);
    process.exit(1);
  }

  const nextSortOrder = (blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) : 0) + 1;

  if (dryRun) {
    console.log(`[dry-run] OK ${CATALOGUE_CODE}: would insert 1 worked_example + 1 "Forstå hvorfor" reasoning block. No rows written.`);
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
