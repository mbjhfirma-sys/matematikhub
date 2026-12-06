/**
 * One-off manual seed for HF-MAT-C-17-10 — deliberately NOT going
 * through `runFreshLessonSeedBatch`. Same honest pattern as
 * HF-MAT-C-09-02/13-13/14-06/16-03: a genuine PROOF/explanation-
 * walkthrough lesson (why sin/cos/tan depend only on the angle, via
 * similar triangles and the unit circle), content-only, no new dynamic
 * family warranted — this lesson's own context names the sibling
 * `triangle-trig.choose-function.v1` family only as a conceptual
 * neighbour, not as this lesson's own practice mechanism.
 *
 * Direct DB check before writing this (never assumed): confirm
 * HF-MAT-C-17-10 has only a `video` block and zero completions before
 * running for real.
 *
 * Content below is drawn directly from this lesson's own manuscript
 * (Mathhub_Complete_Curriculum_Package/lessons/17.json, lesson index 9):
 * the 3-4-5 / 6-8-10 similar-triangles argument, the k-scaling algebra,
 * and the unit-circle placement.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/seed-chapter17-10-manual.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-17-10";

const WORKED_EXAMPLE = {
  problemDa:
    "En lille retvinklet trekant har kateter 3 og 4 cm og hypotenuse 5 cm. En stor, ensvinklet trekant (forstørret med faktor 2) har kateter 6 og 8 cm og hypotenuse 10 cm. Begge har samme spidse vinkel (mellem den lange katete og hypotenusen). Vis, at sinus, cosinus og tangens til denne vinkel er ens i begge trekanter — og forklar HVORFOR det altid gælder.",
  bodyDa:
    "I den lille trekant: sin=3/5=0,6, cos=4/5=0,8, tan=3/4=0,75. I den store trekant: sin=6/10=0,6 (forkortes med 2 til 3/5), cos=8/10=0,8, tan=6/8=0,75. Alle tre forholdstal er IDENTISKE, selv om trekanterne har forskellig størrelse.\n\n" +
    "Den generelle forklaring: lad den modstående katete være a, den hosliggende b og hypotenusen c. Forstørres trekanten med en positiv faktor k, bliver længderne k·a, k·b og k·c. Sinus i den forstørrede trekant er (k·a)/(k·c) — faktoren k kan forkortes væk i tæller og nævner (fordi k≠0), og tilbage står a/c, nøjagtigt samme forhold som i den oprindelige trekant. Præcis samme argument gælder for b/c (cosinus) og a/b (tangens).\n\n" +
    "Den geometriske forklaring via enhedscirklen: placer vinklen ved origo med den hosliggende katete langs den positive x-akse, og skaler trekanten, så hypotenusen får længden 1 (gang alle sider med 1/c). Den modstående katete får da længden a/c, og den hosliggende får længden b/c. Hypotenusens endepunkt ender PÅ cirklen (fordi den nu er 1 lang), med x-koordinat b/c og y-koordinat a/c.\n\n" +
    "På enhedscirklen ER cosinus netop x-koordinaten, og sinus er y-koordinaten — det er selve DEFINITIONEN af de to funktioner for en given vinkel, ikke en tilfældighed, der skal bevises separat. Tangens er sinus divideret med cosinus: (a/c)/(b/c). At dividere med en brøk svarer til at gange med den omvendte, så c-faktoren forkortes væk igen, og tilbage er a/b.\n\n" +
    "Det afgørende punkt: ALLE retvinklede trekanter med samme spidse vinkel er ensvinklede (samme vinkler, kun anden størrelse), og ensvinklede trekanter har samme forholdstal mellem tilsvarende sider. Derfor kan sinus, cosinus og tangens defineres som funktioner af VINKLEN ALENE — de får én bestemt værdi for hver vinkel, uanset hvor stor den konkrete trekant, man måler i, er.",
};

const REASONING_CHECK = {
  promptDa:
    "To retvinklede trekanter har samme spidse vinkel, men den ene er præcis dobbelt så stor som den anden (alle sider er fordoblet). Er sinus til denne vinkel også dobbelt så stor i den store trekant?",
  options: [
    {
      id: "no-ratio-unchanged-k-cancels",
      textDa:
        "Nej — sinus er et FORHOLD mellem to sider (modstående/hypotenuse), og når begge sider fordobles, fordobles både tæller og nævner. Faktoren 2 (eller generelt k) kan altid forkortes væk, så forholdet — og dermed sinusværdien — er UÆNDRET",
      isCorrect: true,
    },
    { id: "yes-sine-doubles", textDa: "Ja, når trekanten fordobles, fordobles også sinusværdien til den samme vinkel", isCorrect: false },
    { id: "cannot-know-without-measuring", textDa: "Det kan ikke afgøres uden at måle begge trekanter direkte — det afhænger af den konkrete størrelse", isCorrect: false },
  ],
  explanationDa:
    "Sinus (og cosinus og tangens) er defineret som et FORHOLD mellem to sidelængder, ikke som en sidelængde i sig selv. Forstørres en trekant med en faktor k (her k=2), bliver den modstående katete k·a og hypotenusen k·c, men forholdet (k·a)/(k·c) forenkles altid til a/c — faktoren k forkortes væk i tæller og nævner, uanset hvilken værdi k har. Det er netop grunden til, at sinus, cosinus og tangens kan tabelopslås eller beregnes som rene funktioner af VINKLEN, uden at man behøver kende trekantens konkrete størrelse: alle ensvinklede trekanter (samme vinkler, vilkårlig størrelse) giver samme forholdstal.",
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
