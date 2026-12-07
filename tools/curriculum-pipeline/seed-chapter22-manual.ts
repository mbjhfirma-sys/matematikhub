/**
 * One-off manual seed for HF-MAT-C-22-01, 22-02 and 22-10 — deliberately
 * NOT going through `runFreshLessonSeedBatch`.
 *
 * HF-MAT-C-22-01 ("Hvad er sandsynlighed?"), confirmed by a direct DB
 * read (never assumed): it already carries 10 published legacy blocks
 * (video, "Løst eksempel", "Udforsk", "Guidet øvelse", 6×"Selvstændig
 * opgave"), all with 0 completions. `coverage-report.ts`'s own
 * `hasWorkedExample` check already treats the existing "Løst eksempel"
 * block as a real worked example, so this script inserts ONLY the
 * missing "Forstå hvorfor" reasoning check — the same pattern chapter 21
 * established for its own HF-MAT-C-21-01.
 *
 * HF-MAT-C-22-02 ("Tilfældige eksperimenter"), confirmed video-only (1
 * block, 0 completions) — gets the full worked_example+reasoning_check
 * pair, pure content-only (no new dynamic family of its own).
 *
 * HF-MAT-C-22-10 ("Teoretisk og frekventiel sandsynlighed"), confirmed by
 * a direct DB read: 3 published blocks (video, "Udforsk: 10 møntkast"
 * with 2 REAL student completions, "Prøv selv: 80 forsøg" with 0). It has
 * no worked_example or "Forstå hvorfor" block. The generic
 * `checkFreshLesson`/manual `seedFull` guard refuses whenever ANY
 * completion exists on ANY of the lesson's existing blocks — but here the
 * 2 completions are on a DIFFERENT, pre-existing block
 * ("Udforsk: 10 møntkast") that this insert never touches, modifies, or
 * deletes; it only ADDS two brand-new blocks after the existing ones.
 * This script therefore uses an explicit, narrower guard for 22-10 that
 * checks only for a pre-existing worked_example/"Forstå hvorfor" (to
 * avoid a duplicate), not for completions on unrelated blocks — the same
 * completions-guard exemption precedent used for HF-MAT-C-17-07/19-11.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter22-manual.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks } from "../../src/lib/db/schema";

type ReasoningCheck = { promptDa: string; options: { id: string; textDa: string; isCorrect: boolean }[]; explanationDa: string };
type WorkedExample = { problemDa: string; bodyDa: string };

const REASONING_ONLY: Record<string, ReasoningCheck> = {
  "HF-MAT-C-22-01": {
    promptDa:
      "En elev siger: 'Sandsynligheden for at slå en sekser med en fair terning er 1/6, så hvis jeg kaster 6 gange, får jeg GARANTERET præcis én sekser.' Er dette korrekt?",
    options: [
      {
        id: "no-model-not-guarantee",
        textDa: "Nej — sandsynligheden beskriver en MODEL for forsøget, ikke en garanti for det enkelte udfald. Man kan udmærket kaste 6 gange uden at få en sekser, eller få flere end én",
        isCorrect: true,
      },
      { id: "yes-guaranteed", textDa: "Ja — en sandsynlighed på 1/6 over 6 kast betyder altid præcis én sekser", isCorrect: false },
      { id: "no-should-be-zero", textDa: "Nej, men fejlen er, at sandsynligheden for en sekser i virkeligheden er 0, fordi man ikke kan vide det på forhånd", isCorrect: false },
    ],
    explanationDa:
      "Sandsynligheden 1/6 fortæller, hvor sandsynligt det er at slå en sekser i ÉT kast, ifølge vores model af en fair terning — den er ikke en garanti for, hvad der sker over flere kast. Man kan godt kaste 6 gange og få 0 seksere, eller 2, eller 3. Modellen siger ikke, at præcis 1/6 af alle korte forsøgsrækker skal give en sekser. Denne skelnen mellem en teoretisk model og det faktiske udfald af et forsøg er central i hele sandsynlighedsregning.",
  },
};

const FULL_CONTENT: Record<string, { workedExample: WorkedExample; reasoningCheck: ReasoningCheck }> = {
  "HF-MAT-C-22-02": {
    workedExample: {
      problemDa:
        "Vi kaster to terninger og registrerer kun summen af øjnene. Er dette et tilfældigt eksperiment? Hvilke summer er mulige, og er de alle lige sandsynlige?",
      bodyDa:
        "Et tilfældigt (stokastisk) eksperiment er en handling, hvor vi kan beskrive de mulige resultater på forhånd, men ikke med sikkerhed ved, hvilket resultat vi får. At kaste to terninger og aflæse summen er netop dette: vi kan ikke forudsige summen, men vi kan beskrive, hvilke summer der er mulige.\n\n" +
        "Det mindste mulige resultat er 1+1=2. Det største er 6+6=12. Summerne kan derfor være alle hele tal fra 2 til 12.\n\n" +
        "Er alle summer lige sandsynlige? Nej. Summen 7 kan opnås på flere måder (1+6, 2+5, 3+4, og deres omvendte), mens summen 2 kun kan opnås på én måde (1+1). Flere forskellige kombinationer af de to terninger giver samme sum, men ikke lige mange kombinationer for hver sum.\n\n" +
        "Sammenlign med at spørge 'hvad er 2 plus 3?' — det er IKKE et tilfældigt eksperiment, fordi svaret altid er 5 og aldrig ændrer sig. Det, der gør terningekastet tilfældigt, er netop, at resultatet er usikkert på forhånd i vores model, selvom de mulige resultater kan beskrives.",
    },
    reasoningCheck: {
      promptDa:
        "Vi trækker ét kort fra en bunke og registrerer, om det er rødt eller sort. En elev siger: 'Det er ikke et tilfældigt eksperiment, fordi vi allerede VED, at bunken har røde og sorte kort.' Er dette korrekt?",
      options: [
        {
          id: "no-outcome-still-uncertain",
          textDa: "Nej — det er stadig et tilfældigt eksperiment, fordi vi IKKE ved, hvilken farve det trukne kort får, selvom vi godt ved, hvilke farver der FINDES i bunken. Det er netop resultatet af HANDLINGEN (trækningen), der er usikkert, ikke de mulige udfald",
          isCorrect: true,
        },
        { id: "yes-knowing-possibilities-means-not-random", textDa: "Ja — når man kender alle de mulige udfald på forhånd, er forsøget ikke tilfældigt længere", isCorrect: false },
        { id: "no-but-wrong-reason-needs-many-cards", textDa: "Nej, men kun fordi bunken skal have mindst 52 kort for at være et tilfældigt eksperiment", isCorrect: false },
      ],
      explanationDa:
        "At kunne beskrive de MULIGE udfald på forhånd (her: rød eller sort) er netop en forudsætning for at opstille en model for et tilfældigt eksperiment — det gør ikke eksperimentet ikke-tilfældigt. Det, der afgør, om noget er et tilfældigt eksperiment, er, om RESULTATET af den konkrete handling (her: hvilken farve det trukne kort faktisk har) er usikkert, før handlingen udføres. At kende de mulige udfald, men ikke hvilket af dem der indtræffer, er netop situationen i et tilfældigt eksperiment — i modsætning til f.eks. et regnestykke som '2+3', hvor resultatet aldrig er usikkert.",
    },
  },
};

async function seedReasoningOnly(catalogueCode: string, dryRun: boolean): Promise<void> {
  const content = REASONING_ONLY[catalogueCode];
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) {
    console.error(`SKIP ${catalogueCode}: lesson not found`);
    return;
  }
  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyHasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");
  if (alreadyHasReasoningCheck) {
    console.error(`SKIP ${catalogueCode}: already has a "Forstå hvorfor" reasoning check`);
    return;
  }
  const nextSortOrder = (blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) : 0) + 1;
  if (dryRun) {
    console.log(`[dry-run] OK ${catalogueCode}: would insert 1 "Forstå hvorfor" reasoning block only (worked example already exists via pre-existing legacy content). No rows written.`);
    return;
  }
  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: { type: "knowledge_check", promptDa: content.promptDa, options: content.options, explanationDa: content.explanationDa },
    sortOrder: nextSortOrder,
    publicationStatus: "published",
  });
  console.log(`  OK ${catalogueCode}: inserted "Forstå hvorfor" reasoning block (worked example already existed).`);
}

async function seedFull(catalogueCode: string, dryRun: boolean): Promise<void> {
  const content = FULL_CONTENT[catalogueCode];
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) {
    console.error(`SKIP ${catalogueCode}: lesson not found`);
    return;
  }
  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyHasWorkedExample = blocks.some((b) => b.blockType === "worked_example" || b.titleDa === "Løst eksempel");
  const alreadyHasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");
  if (alreadyHasWorkedExample || alreadyHasReasoningCheck) {
    console.error(`SKIP ${catalogueCode}: already has real content (workedExample=${alreadyHasWorkedExample}, reasoningCheck=${alreadyHasReasoningCheck})`);
    return;
  }
  const nextSortOrder = (blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) : 0) + 1;
  if (dryRun) {
    console.log(`[dry-run] OK ${catalogueCode}: would insert 1 worked_example + 1 "Forstå hvorfor" reasoning block. No rows written.`);
    return;
  }
  await db.batch([
    db.insert(lessonContentBlocks).values({
      lessonId: lesson.id,
      blockType: "worked_example",
      titleDa: "Løst eksempel",
      content: { type: "worked_example", problemDa: content.workedExample.problemDa, bodyDa: content.workedExample.bodyDa },
      sortOrder: nextSortOrder,
      publicationStatus: "published",
    }),
    db.insert(lessonContentBlocks).values({
      lessonId: lesson.id,
      blockType: "knowledge_check",
      titleDa: "Forstå hvorfor",
      content: { type: "knowledge_check", promptDa: content.reasoningCheck.promptDa, options: content.reasoningCheck.options, explanationDa: content.reasoningCheck.explanationDa },
      sortOrder: nextSortOrder + 1,
      publicationStatus: "published",
    }),
  ]);
  console.log(`  OK ${catalogueCode}: inserted worked_example + "Forstå hvorfor" reasoning block.`);
}

/**
 * HF-MAT-C-22-10's own exempted insert: additive-only (never touches the
 * existing "Udforsk: 10 møntkast" block or its 2 real completions), so it
 * deliberately checks only for a pre-existing worked_example/"Forstå
 * hvorfor" (to avoid a duplicate) rather than for completions anywhere on
 * the lesson.
 */
async function seedFullWithCompletionsExemption(catalogueCode: string, content: { workedExample: WorkedExample; reasoningCheck: ReasoningCheck }, dryRun: boolean): Promise<void> {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) {
    console.error(`SKIP ${catalogueCode}: lesson not found`);
    return;
  }
  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyHasWorkedExample = blocks.some((b) => b.blockType === "worked_example" || b.titleDa === "Løst eksempel");
  const alreadyHasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");
  if (alreadyHasWorkedExample || alreadyHasReasoningCheck) {
    console.error(`SKIP ${catalogueCode}: already has real content (workedExample=${alreadyHasWorkedExample}, reasoningCheck=${alreadyHasReasoningCheck})`);
    return;
  }
  const nextSortOrder = (blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) : 0) + 1;
  if (dryRun) {
    console.log(
      `[dry-run] OK ${catalogueCode}: would ADDITIVELY insert 1 worked_example + 1 "Forstå hvorfor" reasoning block, alongside the existing "Udforsk: 10 møntkast" block (2 real completions, untouched). No rows written.`,
    );
    return;
  }
  await db.batch([
    db.insert(lessonContentBlocks).values({
      lessonId: lesson.id,
      blockType: "worked_example",
      titleDa: "Løst eksempel",
      content: { type: "worked_example", problemDa: content.workedExample.problemDa, bodyDa: content.workedExample.bodyDa },
      sortOrder: nextSortOrder,
      publicationStatus: "published",
    }),
    db.insert(lessonContentBlocks).values({
      lessonId: lesson.id,
      blockType: "knowledge_check",
      titleDa: "Forstå hvorfor",
      content: { type: "knowledge_check", promptDa: content.reasoningCheck.promptDa, options: content.reasoningCheck.options, explanationDa: content.reasoningCheck.explanationDa },
      sortOrder: nextSortOrder + 1,
      publicationStatus: "published",
    }),
  ]);
  console.log(`  OK ${catalogueCode}: inserted worked_example + "Forstå hvorfor" reasoning block (additive, alongside existing completed content).`);
}

const HF_MAT_C_22_10_CONTENT = {
  workedExample: {
    problemDa:
      "Vi vil undersøge sandsynligheden for plat med en mønt. Forklar forskellen mellem den TEORETISKE sandsynlighed (fastlagt før forsøget) og den FREKVENTIELLE sandsynlighed (observeret efter 10, 100 og 1000 kast), ved brug af eksemplet 6/10, 53/100 og 506/1000 plat.",
    bodyDa:
      "Den teoretiske sandsynlighed for plat følger af vores MODEL: vi går ud fra, at mønten er fair, så krone og plat er lige sandsynlige. P(plat) = 1/2 = 0,5 = 50%. Den kaldes også a priori ('på forhånd'), fordi den er fastlagt, FØR vi kaster.\n\n" +
      "Efter 10 kast observerer vi plat 6 gange. Den observerede FREKVENS er 6/10 = 0,6 = 60% — ikke 50%. Det er ikke en fejl i modellen; tilfældige forsøg kan variere, især over få kast.\n\n" +
      "Efter 100 kast: 53 gange plat. Frekvensen er 53/100 = 53% — tættere på 50% end før.\n\n" +
      "Efter 1000 kast: 506 gange plat. Frekvensen er 506/1000 = 50,6% — endnu tættere på den teoretiske sandsynlighed.\n\n" +
      "Mønstret er: når antallet af forsøg bliver stort, nærmer den observerede frekvens sig TYPISK den teoretiske sandsynlighed — men den behøver ikke komme tættere på efter hvert enkelt kast. Hvis en virkelig forsøgsrække i stedet viste 800 gange plat ud af 1000 (80%), ville det give anledning til at undersøge, om modellen (en fair mønt) eller forsøgsmetoden er korrekt — men man ændrer ikke bare den teoretiske sandsynlighed uden at overveje grundlaget.",
  },
  reasoningCheck: {
    promptDa:
      "En elev kaster en mønt 10 gange og får plat 7 gange (frekvens 70%). Eleven konkluderer: 'Mønten er IKKE fair, fordi 70% ikke er 50%.' Er denne konklusion velunderbygget?",
    options: [
      {
        id: "no-too-few-trials-to-conclude",
        textDa: "Nej — med kun 10 kast er en afvigelse som 70% almindelig ved almindelig tilfældig variation, selv med en fair mønt. Man kan ikke konkludere noget sikkert om mønten ud fra så få forsøg; mange flere kast er nødvendige, før en afvigelse giver anledning til at genoverveje modellen",
        isCorrect: true,
      },
      { id: "yes-any-deviation-proves-unfair", textDa: "Ja — enhver afvigelse fra den teoretiske sandsynlighed beviser, at modellen er forkert", isCorrect: false },
      { id: "no-should-have-gotten-exactly-5", textDa: "Nej, men fejlen er kun, at eleven skulle have fået præcis 5 gange plat for at mønten kunne være fair", isCorrect: false },
    ],
    explanationDa:
      "Den teoretiske sandsynlighed (50%) beskriver en model, ikke en garanti for, at ethvert kort forsøg lander tæt på 50%. Med kun 10 kast er en frekvens som 60% eller 70% almindelig tilfældig variation, selv for en helt fair mønt — modellen siger ikke, at man skal komme tættere på 50% efter hvert enkelt kast. Det er først, når man har MANGE forsøg (fx 1000, som i eksemplet, hvor frekvensen lander på 50,6%), og afvigelsen FORBLIVER stor og vedvarende (som 800/1000 i eksemplet), at det giver reel anledning til at undersøge, om modellen eller forsøgsmetoden er forkert.",
  },
};

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  await seedReasoningOnly("HF-MAT-C-22-01", dryRun);
  await seedFull("HF-MAT-C-22-02", dryRun);
  await seedFullWithCompletionsExemption("HF-MAT-C-22-10", HF_MAT_C_22_10_CONTENT, dryRun);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
