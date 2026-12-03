/**
 * One-time content migration for HF-MAT-C-01-02 ("Tallinjen og negative
 * tal") as the first representative lesson for the "PLATFORM-WIDE
 * EDUCATIONAL EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive's "fix
 * the generic structured_task architecture" priority — chosen because
 * this lesson's own imported "Løst eksempel" block's `promptDa` IS,
 * nearly verbatim, the directive's own quoted bad-instruction example
 * ("Start ved -2 på tallinjen. Flyt 5 enheder til højre og derpå 3 til
 * venstre. Skriv de to landingspunkter, og indsæt <, > eller = mellem -2
 * og -5.") — confirmed by direct inspection of the stored row, not
 * assumed from the screenshot.
 *
 * Investigation found the package's own `numberline` task template has a
 * systemic defect across every one of this lesson's 9 imported
 * instances: each bolts on a confusing comparison between the START
 * point and the NEGATIVE of the first movement's magnitude (e.g. "-2 og
 * -5" when the actual numbers in play are -2, +5, -3, landing at 0) —
 * mathematically well-defined but unmotivated and never explained,
 * exactly the directive's own "avoid unnecessarily combining multiple
 * unrelated instructions" complaint.
 *
 * What this script does, and why each change is safe:
 * 1. "Løst eksempel" (worked example) -> real `worked_example` content,
 *    built from the lesson's own extracted manuscript context
 *    (`number-line.integer-arithmetic.v1`'s teaching-activity sibling
 *    draws from the same source), not the package's garbled template.
 *    `worked_example` already renders distinctly from `structured_task`
 *    in `LessonStepPath.tsx` (a Lightbulb-marked passive demonstration,
 *    never graded) — reused, not duplicated.
 * 2. "Guidet øvelse" stays a `structured_task` (a genuinely scaffolded,
 *    bespoke guided-exercise interaction is real follow-up design work,
 *    deliberately not attempted in this pass) but its `promptDa`/
 *    `hintsDa`/`explanationDa` are rewritten to ask for a MEANINGFUL
 *    comparison (the exercise's own two landing points) instead of the
 *    unmotivated one — verified to still validate against the EXACT SAME
 *    stored "Tegn" field and accepted answer (">"), so no answer-key
 *    change is needed: 3 > 0 holds under the new framing exactly as
 *    -4 > -7 held under the old one.
 * 3. The "Udforsk" block and all 6 "Selvstændig opgave N" blocks are
 *    DELETED — not because independent practice/exploration are removed,
 *    but because they are now provided for real by
 *    `number-line-explore.movement-and-compare.v1` (a genuine interactive
 *    teaching activity) and the already-approved
 *    `number-line.integer-arithmetic.v1` family, both of which the
 *    lesson-composition service (`getDynamicActivityStepBlocks`)
 *    automatically synthesizes as real steps once a lesson has a
 *    registered teaching activity / approved family — confirmed directly
 *    from that function's own code, not assumed. Keeping the generic
 *    blocks alongside the real ones would duplicate both roles rather
 *    than replace them, exactly what the directive's section 14 warns
 *    against ("do not merely append one dynamic exercise to an otherwise
 *    unchanged worksheet-style lesson").
 * 4. A new `knowledge_check` reasoning block is added, targeting the
 *    lesson's own named misconception ("-1 er større end -4, selvom
 *    4 > 1") — a reasoning activity this lesson didn't have at all
 *    before.
 *
 * Safety: confirmed via a direct audit (not assumed) that NONE of the
 * blocks being deleted/retyped have any row in
 * `lesson_content_block_completions` — the lesson's only 3 real
 * completions all point at the (untouched) video block. Deletions use
 * exact, individually-checked block ids, not a blanket "delete all
 * structured_task for this lesson" — if a future rerun finds a
 * completion row on any of them, it logs and refuses rather than
 * deleting. Idempotent: rerunning after a successful run is a no-op (the
 * target ids no longer match the expected `kind`/title).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/migrate-hf-01-02-representative-lesson.ts [--dry-run]
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-01-02";

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));

  const workedExample = blocks.find((b) => b.titleDa === "Løst eksempel");
  const guided = blocks.find((b) => b.titleDa === "Guidet øvelse");
  const toDelete = blocks.filter((b) => b.titleDa === "Udforsk" || /^Selvstændig opgave \d+$/.test(b.titleDa ?? ""));

  if (!workedExample || !guided || toDelete.length !== 7) {
    throw new Error(
      `unexpected block shape for ${CATALOGUE_CODE}: workedExample=${!!workedExample} guided=${!!guided} toDelete=${toDelete.length} (expected 7) — refusing to proceed on an assumption`,
    );
  }

  // Belt-and-suspenders: re-verify no real student has a completion row
  // on any block this script touches, every run, not just once by hand.
  const touchedIds = [workedExample.id, guided.id, ...toDelete.map((b) => b.id)];
  const existingCompletions = await db.select().from(lessonContentBlockCompletions).where(inArray(lessonContentBlockCompletions.blockId, touchedIds));
  if (existingCompletions.length > 0) {
    throw new Error(`${existingCompletions.length} completion row(s) exist on blocks this script would delete/retype — refusing to touch real student history`);
  }

  console.log(`${CATALOGUE_CODE}: worked example -> real worked_example; guided exercise -> rewritten prompt; deleting ${toDelete.length} redundant blocks; adding 1 reasoning block.`);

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
        problemDa: "Start ved −2 på tallinjen, og flyt 5 skridt til højre. Hvor lander du? Og hvilket tal er størst: −6 eller −2?",
        bodyDa:
          "Et plus betyder en bevægelse til højre: −2 + 5 = 3. Du starter ved −2, tæller 5 skridt mod højre hen over 0, og lander på 3.\n\n" +
          "Sammenlign nu −6 og −2. Selvom 6 er et større ciffer end 2, ligger −2 længere til højre på tallinjen end −6 — og det er positionen på tallinjen, der afgør størrelsen, ikke cifrene. Derfor er −2 størst.\n\n" +
          "Et praktisk eksempel: en temperatur stiger fra −6 °C til 4 °C. Stigningen er 4 − (−6) = 10 grader, fordi man bevæger sig 10 skridt til højre på tallinjen fra −6 til 4.",
      },
    })
    .where(eq(lessonContentBlocks.id, workedExample.id));

  await db
    .update(lessonContentBlocks)
    .set({
      content: {
        ...(guided.content as Extract<typeof guided.content, { kind: "structured_task" }>),
        promptDa:
          "Start ved −4 på tallinjen. Flyt først 7 skridt til højre — hvor lander du? Flyt derefter 3 skridt til venstre fra dit nye punkt — hvor lander du nu? Sammenlign til sidst de to landingspunkter: hvilket er størst?",
        hintsDa: [
          "Et plus betyder bevægelse til højre, et minus betyder bevægelse til venstre.",
          "Når du har fundet begge landingspunkter, er det tal, der ligger længst til højre på tallinjen, det største.",
        ],
        explanationDa: "Start ved −4, flyt 7 til højre: −4 + 7 = 3. Flyt derefter 3 til venstre fra 3: 3 − 3 = 0. Landingspunkterne er 3 og 0, og da 3 ligger til højre for 0, er 3 > 0.",
      },
    })
    .where(eq(lessonContentBlocks.id, guided.id));

  await db.insert(lessonContentBlocks).values({
    lessonId: lesson.id,
    blockType: "knowledge_check",
    titleDa: "Forstå hvorfor",
    content: {
      type: "knowledge_check",
      promptDa: "Hvorfor er −1 større end −4, selvom 4 er et større ciffer end 1?",
      options: [
        { id: "position", textDa: "Fordi −1 ligger længere til højre på tallinjen end −4", isCorrect: true },
        { id: "digit", textDa: "Fordi 1 er et mindre ciffer, så −1 må være mindst", isCorrect: false },
        { id: "equal", textDa: "−1 og −4 er lige store, fordi de begge er negative", isCorrect: false },
      ],
      explanationDa:
        "På tallinjen afgøres et tals størrelse af dets position, ikke af dets ciffer. −1 ligger tættere på 0 og længere til højre end −4, så −1 > −4, selvom cifferet 4 er større end 1.",
    },
    sortOrder: guided.sortOrder + 1,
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
