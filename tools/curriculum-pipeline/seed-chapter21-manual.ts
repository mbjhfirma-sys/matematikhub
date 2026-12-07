/**
 * One-off manual seed for HF-MAT-C-21-01, 21-02 and 21-10 — deliberately
 * NOT going through `runFreshLessonSeedBatch`. None of these three gets a
 * new dynamic family: each one's own distinctive skill is conceptual
 * (what combinatorics IS, systematic listing as a drawing/method skill,
 * and following a DERIVATION for why the combination formula divides by
 * r!) rather than its own new computation — same honest pattern as every
 * other content-only lesson this session.
 *
 * HF-MAT-C-21-01 is a special case, confirmed by a direct DB read (never
 * assumed): it already carries 9 published `interactive_exercise` blocks
 * from an earlier session (a generic "counting" structured-task
 * component, same family as `statistics-task.ts`/19-01's own pre-existing
 * content) — including one titled "Løst eksempel", which
 * `coverage-report.ts`'s own `hasWorkedExample` check already treats as a
 * real worked example. Inserting a SECOND worked_example here would be a
 * genuinely redundant duplicate, not an honest fix — this script inserts
 * ONLY the missing `knowledge_check` ("Forstå hvorfor") for 21-01, and
 * the full worked_example+reasoning_check pair for 21-02/21-10 (confirmed
 * video-only, zero completions, by the same direct DB read).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter21-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

type ReasoningCheck = { promptDa: string; options: { id: string; textDa: string; isCorrect: boolean }[]; explanationDa: string };
type WorkedExample = { problemDa: string; bodyDa: string };

const REASONING_ONLY: Record<string, ReasoningCheck> = {
  "HF-MAT-C-21-01": {
    promptDa:
      "En elev skal vælge ét outfit: én af 4 trøjer OG ét af 3 par bukser (begge dele skal vælges). Eleven regner 4+3=7. Er det korrekt?",
    options: [
      {
        id: "no-should-multiply-both-chosen",
        textDa:
          "Nej — her skal BEGGE dele vælges (en trøje OG et par bukser), så hver af de 4 trøjer kan kombineres med hver af de 3 bukser. Det kalder på multiplikation, ikke addition: 4·3=12, ikke 4+3=7",
        isCorrect: true,
      },
      { id: "yes-7-is-correct", textDa: "Ja, 4+3=7 er korrekt, fordi der i alt er 4+3=7 ting at vælge imellem", isCorrect: false },
      { id: "no-should-be-4-3-subtraction", textDa: "Nej, det korrekte regnestykke er i stedet 4−3=1", isCorrect: false },
      { id: "no-should-add-then-multiply", textDa: "Nej, man skal først lægge sammen og derefter gange med antallet af hatte", isCorrect: false },
    ],
    explanationDa:
      "Ordet 'OG' (begge dele skal vælges: en trøje OG et par bukser) peger på multiplikationsprincippet, ikke additionsprincippet. Additionsprincippet (m+n) gælder kun, når man vælger ÉT element i alt fra enten den ene gruppe ELLER den anden — fx 'vælg enten en trøje ELLER et par bukser, men kun ét stykke tøj i alt' ville givet 4+3=7. Men her skal eleven bære BÅDE en trøje OG et par bukser samtidig, og hver af de 4 trøjer kan frit kombineres med hver af de 3 bukser — det giver 4·3=12 forskellige outfits, ikke 7. At forveksle 'og' (multiplikation) med 'enten-eller' (addition) er netop den typiske begynderfejl, dette kapitel bygger videre på i de kommende, mere formelle lektioner.",
  },
};

const FULL_CONTENT: Record<string, { workedExample: WorkedExample; reasoningCheck: ReasoningCheck }> = {
  "HF-MAT-C-21-02": {
    workedExample: {
      problemDa: "Du har 2 farver (rød, blå) og 3 former (cirkel, trekant, firkant). Opstil systematisk alle symboler, der består af én farve og én form — først som en liste, så som en tabel, så som et tælletræ.",
      bodyDa:
        "Liste: hold farven fast, gennemgå alle former. Rød: rød cirkel, rød trekant, rød firkant. Blå: blå cirkel, blå trekant, blå firkant. I alt 6 symboler — ingen er overset, og ingen er gentaget, fordi vi systematisk gennemgik én farve ad gangen.\n\n" +
        "Tabel: farverne som rækker, formerne som kolonner. 2 rækker × 3 kolonner = 6 celler, én celle per symbol.\n\n" +
        "Tælletræ: ét startpunkt, 2 grene (rød, blå), og fra hver farvegren 3 nye grene (de tre former). 2·3=6 endepunkter, hvert svarende til ét symbol.\n\n" +
        "Hvad hvis blå trekant IKKE er tilladt? Vi fjerner netop dén celle/gren — nu er der 5 muligheder, ikke 6. Man må ikke bare gange 2 med 3, hvis ikke alle kombinationer rent faktisk er tilladt.\n\n" +
        "Pointen med alle tre metoder (liste, tabel, tælletræ) er den samme: hold ét valg fast, mens du systematisk gennemgår de andre — det er, hvad der sikrer, at ingen mulighed overses eller tælles dobbelt.",
    },
    reasoningCheck: {
      promptDa: "En elev skal opstille alle symboler fra 2 farver og 3 former, men skriver dem i en helt tilfældig rækkefølge (ikke farve for farve eller form for form). Hvad er risikoen ved denne fremgangsmåde?",
      options: [
        {
          id: "risk-of-missing-or-duplicating",
          textDa: "Risikoen er, at eleven kommer til at overse en mulighed eller skrive den samme kombination op to gange, fordi der ikke er noget system, der garanterer, at alle og kun alle kombinationer bliver talt med",
          isCorrect: true,
        },
        { id: "no-risk-random-order-fine", textDa: "Der er ingen risiko — rækkefølgen, symbolerne skrives op i, har ingen betydning for, om optællingen bliver korrekt", isCorrect: false },
        { id: "risk-wrong-total-count-formula", textDa: "Risikoen er udelukkende, at multiplikationsformlen (2·3) bliver forkert anvendt, ikke at nogle symboler mangler eller gentages", isCorrect: false },
      ],
      explanationDa:
        "Uden et system (fx 'hold farven fast, gennemgå alle former') er der ingen garanti for, at eleven rent faktisk når omkring alle kombinationer præcis én gang — man kan let komme til at glemme en kombination (fx 'blå firkant') eller skrive en anden op to gange, uden at opdage det, fordi der ikke er noget tjekpunkt undervejs. Systematisk optælling (liste, tabel eller tælletræ) er netop den metode, der garanterer, at optællingen bliver både FULDSTÆNDIG (intet mangler) og KORREKT (intet tælles to gange) — en garanti, tilfældig opskrivning ikke giver.",
    },
  },
  "HF-MAT-C-21-10": {
    workedExample: {
      problemDa: "5 kort A,B,C,D,E. Vælg 3 uden rækkefølge. Følg argumentet for, hvorfor K(5,3)=10, ved først at tælle ORDNEDE valg og derefter dividere.",
      bodyDa:
        "Ordnet (rækkefølge betyder noget): 3 pladser. Plads 1 har 5 muligheder, plads 2 har 4 (én er brugt), plads 3 har 3. Multiplikationsprincippet: 5·4·3=60 ordnede valg.\n\n" +
        "Men vi ville egentlig kun vælge EN GRUPPE på 3 kort, ikke en rækkefølge. Gruppen A,B,C optræder blandt de 60 ordnede valg i 6 forskellige rækkefølger (ABC,ACB,BAC,BCA,CAB,CBA) — alle samme gruppe.\n\n" +
        "Hvorfor netop 6? Fordi en gruppe på 3 elementer selv kan ordnes på 3!=3·2·1=6 måder (multiplikationsprincippet igen, denne gang anvendt på selve ordningen).\n\n" +
        "Hver af de egentlige GRUPPER er altså talt 6 gange blandt de 60 ordnede valg. For at få antallet af GRUPPER (ikke rækkefølger) dividerer vi: 60/6=10.\n\n" +
        "Generelt: ordnet antal = n!/(n−r)!. Divideret med r! (antallet af rækkefølger, en gruppe på r elementer kan ordnes på) giver netop n!/(r!(n−r)!) — kombinationsformlen. Argumentet forudsætter, at elementerne er forskellige, og at hvert element højst vælges én gang.",
    },
    reasoningCheck: {
      promptDa: "En elev følger argumentet for kombinationsformlen, men glemmer at dividere med r! til sidst og svarer, at der er 60 'kombinationer' af 3 kort blandt 5. Hvad er fejlen?",
      options: [
        {
          id: "60-counts-order-not-groups",
          textDa: "60 er det ORDNEDE antal (hvor rækkefølgen tælles som forskellig) — det tæller hver gruppe af 3 kort flere gange (én gang for hver af de 3!=6 rækkefølger, gruppen kan stå i). Det egentlige antal GRUPPER (uden rækkefølge) er 60/6=10",
          isCorrect: true,
        },
        { id: "60-is-correct-answer", textDa: "60 er faktisk det korrekte svar på antallet af kombinationer", isCorrect: false },
        { id: "should-have-multiplied-by-3-factorial", textDa: "Fejlen er, at eleven skulle have ganget 60 med 3! i stedet for at dividere", isCorrect: false },
      ],
      explanationDa:
        "Tallet 60 (=5·4·3) er antallet af ORDNEDE valg — her TÆLLER rækkefølgen, så fx ABC og BAC regnes som to forskellige udfald, selvom det er de samme tre kort. Men en KOMBINATION bryder sig netop ikke om rækkefølgen: ABC og BAC er samme gruppe. Hver gruppe af 3 forskellige kort optræder PRÆCIS 3!=6 gange blandt de 60 ordnede valg (én gang for hver af de 6 mulige rækkefølger, netop disse 3 kort kan stå i). For at finde det egentlige antal GRUPPER skal man derfor dividere det ordnede antal med 3!: 60/6=10 — hvilket netop er kombinationsformlens egen konstruktion.",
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
  const completions = await db
    .select()
    .from(lessonContentBlockCompletions)
    .where(inArray(lessonContentBlockCompletions.blockId, blocks.map((b) => b.id)));
  if (completions.length > 0) {
    console.error(`SKIP ${catalogueCode}: ${completions.length} existing completion(s) — refusing to touch real student history`);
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
  const completions = await db
    .select()
    .from(lessonContentBlockCompletions)
    .where(inArray(lessonContentBlockCompletions.blockId, blocks.map((b) => b.id)));
  if (completions.length > 0) {
    console.error(`SKIP ${catalogueCode}: ${completions.length} existing completion(s) — refusing to touch real student history`);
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

async function main() {
  const dryRun = process.argv.includes("--dry-run");
  await seedReasoningOnly("HF-MAT-C-21-01", dryRun);
  await seedFull("HF-MAT-C-21-02", dryRun);
  await seedFull("HF-MAT-C-21-10", dryRun);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
