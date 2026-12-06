/**
 * One-off manual seed for HF-MAT-C-14-06 — deliberately NOT going
 * through `runFreshLessonSeedBatch`. That function requires the seed's
 * `familyId` to resolve to an APPROVED dynamic exercise family
 * (`getFamilyApprovalStatus`), but this lesson has no `compatibleFamilyIds`
 * mechanism of its own kind: its context names `triangle-basics.
 * angle-sum.v1` only as the closest related family for conceptual
 * reinforcement, not as this lesson's own practice mechanism. This is
 * the same honest pattern HF-MAT-C-09-02/13-13 already established: a
 * genuine PROOF-walkthrough lesson ("follow a geometric argument"), not
 * a parametrized computation — content-only (worked example + reasoning
 * check), no new dynamic family warranted.
 *
 * Direct DB check before writing this (never assumed): HF-MAT-C-14-06
 * has only a `video` block, zero completions — a plain insert.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter14-06-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-14-06";

const WORKED_EXAMPLE = {
  problemDa: "Bevis, at summen af de tre indvendige vinkler i en trekant ABC altid er 180° — ikke kun for én bestemt tegnet trekant, men for ENHVER almindelig (plan) trekant.",
  bodyDa:
    "Tegn en ret linje gennem hjørnet C, parallel med siden AB. De to linjer har samme retning og skærer aldrig hinanden.\n\n" +
    "Når en linje (her AC) skærer to parallelle linjer, er de såkaldte alternatvinkler lige store. Den blå vinkel ved A (mellem AB og AC) har derfor en alternatvinkel af samme størrelse ved C, til venstre for trekanten, under den nye parallelle linje.\n\n" +
    "På samme måde skærer siden BC de to parallelle linjer: den grønne vinkel ved B har en alternatvinkel af samme størrelse ved C, til højre for trekanten.\n\n" +
    "Lige under den nye parallelle linje ligger nu, fra venstre mod højre: den blå vinkel (størrelse A), trekantens egen orange vinkel C, og den grønne vinkel (størrelse B). De tre ligger side om side, uden huller eller overlap, og udfylder tilsammen en lige vinkel — 180°.\n\n" +
    "Derfor er A+C+B=180°, altså A+B+C=180°. Beviset brugte ingen særlig sidelængde eller vinkelstørrelse — det virker derfor for ENHVER trekant, også en stumpvinklet, ikke kun netop den tegnede. Et konkret taleksempel (A=40°, B=60° giver den orange vinkel ved C=80°, og 40+80+60=180) viser reglen i praksis, men er ikke selv beviset for, at den gælder generelt — det er de parallelle linjers egenskab (alternatvinkler), der begrunder reglen for alle trekanter på én gang.",
};

const REASONING_CHECK = {
  promptDa: "Et konkret taleksempel viser, at A=40°, B=60° og C=80° faktisk giver 40+80+60=180. Er dette taleksempel i sig selv et BEVIS for, at vinkelsummen altid er 180° i enhver trekant?",
  options: [
    {
      id: "no-example-is-not-proof",
      textDa: "Nej — et taleksempel viser kun, at reglen holder for netop DISSE tre tal; beviset skal vise, at den holder for ENHVER trekant, uanset dens vinkler, og det kræver argumentet med den parallelle linje og alternatvinklerne",
      isCorrect: true,
    },
    { id: "yes-numbers-prove-it", textDa: "Ja, når tallene går op (giver netop 180), er det bevis nok for alle trekanter", isCorrect: false },
    { id: "no-need-infinite-examples", textDa: "Nej, men kun fordi man ville skulle afprøve uendeligt mange taleksempler for at være sikker", isCorrect: false },
  ],
  explanationDa:
    "Et bevis er en argumentation, der viser, hvorfor en påstand ER SAND UNDER DE GIVNE FORUDSÆTNINGER alene — uden at måle eller afprøve konkrete tal. Beviset for trekantens vinkelsum bruger kun den generelle egenskab, at en parallel linje gennem et hjørne skaber lige store alternatvinkler, og at tre vinkler, der ligger side om side under en ret linje, udfylder 180° — intet af dette er specifikt for 40°/60°/80°. Et taleksempel kan illustrere reglen og gøre den konkret, men det er beviset (ikke tallene) der garanterer, at reglen gælder for ENHVER trekant, inklusive alle de trekanter, man aldrig selv kommer til at måle.",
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
