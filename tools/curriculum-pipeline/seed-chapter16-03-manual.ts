/**
 * One-off manual seed for HF-MAT-C-16-03 — deliberately NOT going
 * through `runFreshLessonSeedBatch`. That function requires the seed's
 * `familyId` to resolve to an APPROVED dynamic exercise family, but this
 * lesson's own context names `right-triangle.verify-pythagoras.v1` only
 * as the closest related family for conceptual reinforcement, not as
 * this lesson's own practice mechanism. Same honest pattern
 * HF-MAT-C-09-02/13-13/14-06 already established: a genuine PROOF-
 * walkthrough lesson (area-rearrangement argument), content-only, no
 * new dynamic family warranted.
 *
 * Direct DB check before writing this (never assumed): HF-MAT-C-16-03
 * has only a `video` block, zero completions — a plain insert.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter16-03-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-16-03";

const WORKED_EXAMPLE = {
  problemDa: "Bevis, at a²+b²=c² i en retvinklet trekant med kateter a, b og hypotenuse c — ikke kun for tallene 3, 4 og 5, men for EN VILKÅRLIG retvinklet trekant.",
  bodyDa:
    "Fire ens retvinklede trekanter (kateter a, b, hypotenuse c) lægges i hjørnerne af et stort kvadrat med sidelængde a+b. Midterfiguren, der opstår, er selv et kvadrat med sidelængde c: ved hvert hjørne mødes de to spidse trekant-vinkler (som tilsammen giver 90°, fordi vinkelsummen i en retvinklet trekant giver 180°−90°=90° til de to andre) sammen med midterfigurens egen vinkel langs en lige linje (180°) — der er derfor netop 90° tilbage til midterfigurens vinkel.\n\n" +
    "Det store kvadrats areal kan nu udtrykkes på to måder. Direkte: (a+b)²=a²+2ab+b² (ved at udregne parentesen). Via de fire trekanter plus midterkvadratet: 4·(½ab)+c²=2ab+c².\n\n" +
    "Da begge udtryk beskriver SAMME areal, må de være lige store: a²+2ab+b²=2ab+c². Trækker man 2ab fra begge sider, forsvinder det midterste led på venstre side, og der står a²+b²=c² tilbage.\n\n" +
    "En alternativ omplacering (de fire trekanter parvis i to rektangler i modsatte hjørner af det samme store kvadrat) efterlader et kvadrat a² og et kvadrat b² som fri plads — præcis det samme frie areal som kvadratet c² i den første opstilling, hvilket viser samme sammenhæng på en anden måde.\n\n" +
    "Beviset bruger bogstaverne a, b og c for en VILKÅRLIG retvinklet trekant — ikke kun de konkrete tal 3, 4 og 5 — så det gælder for ALLE retvinklede trekanter på én gang, ikke blot det ene tegnede eksempel.",
};

const REASONING_CHECK = {
  promptDa: "Et taleksempel bekræfter, at 3²+4²=5² (9+16=25). Er dette taleksempel i sig selv et BEVIS for, at a²+b²=c² gælder i enhver retvinklet trekant?",
  options: [
    {
      id: "no-example-is-not-proof",
      textDa: "Nej — et taleksempel viser kun, at sammenhængen holder for netop disse tre tal; beviset skal vise, at den holder for EN VILKÅRLIG retvinklet trekant (med bogstaverne a, b, c), og det kræver arealargumentet med de fire trekanter i et kvadrat",
      isCorrect: true,
    },
    { id: "yes-numbers-prove-it", textDa: "Ja, når tallene stemmer (giver præcis samme værdi), er det bevis nok for alle retvinklede trekanter", isCorrect: false },
    { id: "no-need-infinite-examples", textDa: "Nej, men kun fordi man ville skulle afprøve uendeligt mange taleksempler for at være sikker", isCorrect: false },
  ],
  explanationDa:
    "Et bevis skal vise, at en påstand er sand for ENHVER retvinklet trekant — ikke kun for de konkrete tal, man har valgt at afprøve. Arealbeviset bruger bogstaverne a, b og c for en vilkårlig retvinklet trekant og viser, at (a+b)² kan udtrykkes på to måder (direkte, og via fire trekanter plus et midterkvadrat), hvilket fører til a²+b²=c² uden at antage noget om de konkrete talværdier. Et taleksempel som 3,4,5 kan illustrere og gøre reglen konkret, men det er arealargumentet (ikke tallene selv) der garanterer, at reglen gælder for alle de retvinklede trekanter, man aldrig selv kommer til at afprøve med tal.",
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
