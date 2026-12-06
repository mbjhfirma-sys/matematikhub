/**
 * One-off manual seed for HF-MAT-C-13-13 — deliberately NOT going
 * through `runFreshLessonSeedBatch`. That function requires the seed's
 * `familyId` to resolve to an APPROVED dynamic exercise family
 * (`getFamilyApprovalStatus`), but this lesson's own `compatibleFamilyIds`
 * names "interest-timeline.compound-growth.v1" — a registered TEACHING
 * ACTIVITY (`src/lib/teaching/activities/interest-timeline.ts`), not an
 * exercise family. This is the same honest pattern HF-MAT-C-09-02 already
 * established: a critical-thinking/concept lesson whose concrete
 * computable sub-skill (evaluate an exponential model at a large x) is
 * already exercised many times over elsewhere in this chapter and
 * chapter 11 — no NEW dynamic family is warranted here.
 *
 * Direct DB check before writing this (never assumed): HF-MAT-C-13-13 has
 * only a `video` block, zero completions — a plain insert.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter13-13-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-13-13";

const WORKED_EXAMPLE = {
  problemDa: "En by med 10.000 indbyggere antages at vokse med 2 % om året: f(x)=10.000·1,02^x. Beregn modellens forudsigelse efter 10 år og efter 100 år, og vurder, hvor langt modellen med rimelighed kan bruges.",
  bodyDa:
    "Efter 10 år: f(10)=10.000·1,02¹⁰≈12.190 indbyggere — en stigning på omkring 2.190. Har byen data for årene 0-5, som ligger tæt på modellens graf, giver det en vis grund til at bruge modellen i DENNE periode.\n\n" +
    "Efter 100 år: f(100)=10.000·1,02¹⁰⁰≈72.446 indbyggere. Regnestykket er korrekt, men det er IKKE i sig selv et bevis på, at byen faktisk bliver så stor — modellen antager, at 2 % vækst fortsætter UÆNDRET hvert eneste år, uden at tage højde for plads til nye boliger, til-/fraflytning, fødsler, dødsfald eller ændringer i arbejdspladser.\n\n" +
    "Sammenligning: en alternativ model med kun 1 %/år vækst (samme begyndelsesværdi) giver efter 10 år ≈11.046 og efter 100 år ≈27.048 — en MEGET mindre langtidsprognose fra en forholdsvis lille forskel i den årlige rate (1 % mod 2 %).\n\n" +
    "Modellen er ikke ubrugelig — den kan være god til at beskrive den periode, man rent faktisk har målt på, og til at undersøge konsekvenserne af en bestemt antagelse. Det afgørende er, hvilke data modellen bygger på, hvilke antagelser den bruger, og hvor langt fra de observerede værdier man ønsker at beregne.",
};

const REASONING_CHECK = {
  promptDa: "Et korrekt udregnet regnestykke (10.000·1,02¹⁰⁰≈72.446) viser, hvad modellen forudsiger 100 år ude i fremtiden. Er dette resultat dermed en realistisk prognose for byens faktiske størrelse om 100 år?",
  options: [
    {
      id: "no-correct-math-is-not-realism",
      textDa: "Ikke nødvendigvis — et korrekt regnestykke viser kun, hvad MODELLEN forudsiger UNDER dens egne antagelser (her: uændret 2 % vækst hvert år i 100 år). Det er ikke i sig selv et bevis på, at denne antagelse rent faktisk holder så langt ude i fremtiden",
      isCorrect: true,
    },
    { id: "yes-math-guarantees-reality", textDa: "Ja, et matematisk korrekt regnestykke er altid en realistisk prognose, uanset hvor langt ud i fremtiden det peger", isCorrect: false },
    { id: "no-model-is-useless", textDa: "Nej, og det betyder, at modellen er helt ubrugelig og aldrig bør bruges til noget", isCorrect: false },
  ],
  explanationDa:
    "En matematisk model er en FORENKLING, bygget på bestemte antagelser (her: en konstant årlig vækstrate på 2 %). At regnestykket selv er korrekt udført, garanterer ikke, at antagelsen (uændret vækst i 100 år) faktisk holder i virkeligheden — faktorer som boligplads, til-/fraflytning og fødsler/dødsfald kan ændre den faktiske udvikling markant. Det betyder dog ikke, at modellen er ubrugelig generelt: den kan stadig være en god beskrivelse af den periode, man har data for, og nyttig til at undersøge konsekvenserne af en given antagelse — man skal blot vurdere kritisk, hvor langt fra de observerede data man med rimelighed kan bruge den.",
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
