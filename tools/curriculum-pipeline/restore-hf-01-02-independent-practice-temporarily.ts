/**
 * Temporary safety-net restoration for HF-MAT-C-01-02, production only.
 *
 * `migrate-hf-01-02-representative-lesson.ts` deleted this lesson's 6
 * "Selvstændig opgave N" `structured_task` blocks, on the correct
 * assumption that the real, approved `number-line.integer-arithmetic.v1`
 * dynamic family would take over independent practice automatically (via
 * `getDynamicActivityStepBlocks`'s synthesis, gated on
 * `getFamilyApprovalStatus(...) === "approved"`).
 *
 * That assumption broke the moment `buildMisconceptionFeedbackDa` was
 * added to the family (same batch, a genuine, real, unrelated content
 * change): `computeFamilyContentHash` deliberately hashes that hook by
 * `.toString()` (content-hash.ts's own documented reasoning — a prior
 * session found output-probing has a real blind spot for misconception
 * hooks, so this is an intentional trade-off, not a bug to "fix" here).
 * This means the family's PREVIOUSLY recorded approval no longer matches
 * its current content hash under ANY correct computation — confirmed
 * directly (`getFamilyApprovalStatus` returns "stale" on production
 * right now, independent of which toolchain computes it) — so
 * `pickApprovedFamily` correctly stops selecting it until a human
 * re-approves through the real Exercise Studio UI. That gate is working
 * exactly as intended; it is not something to script around for
 * production content.
 *
 * Net effect without this script: HF-MAT-C-01-02 would have ZERO
 * independent-practice step on production — a real regression, not a
 * theoretical one. This script restores the original 6 blocks (their
 * already-backfilled clean titles, exact original content) as a
 * temporary bridge, so the lesson has SOME independent practice while
 * waiting for re-approval.
 *
 * Remove these 6 restored blocks once a reviewer re-approves
 * number-line.integer-arithmetic.v1@number-line-integer-v1 through
 * Exercise Studio — the real dynamic step will then take over
 * automatically, and these would otherwise duplicate it (the exact
 * problem the original migration fixed).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/restore-hf-01-02-independent-practice-temporarily.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, type InteractiveExerciseContent } from "../../src/lib/db/schema";

const CATALOGUE_CODE = "HF-MAT-C-01-02";

type RestoredTask = { title: string; promptDa: string; fieldsAnswers: [number, number, string]; hintsDa: string[]; explanationDa: string };

const TASKS: RestoredTask[] = [
  {
    title: "Selvstændig opgave 1",
    promptDa: "Start ved -2 på tallinjen. Flyt 9 enheder til højre og derpå 5 til venstre. Skriv de to landingspunkter, og indsæt <, > eller = mellem -2 og -9.",
    fieldsAnswers: [7, 2, ">"],
    hintsDa: ["En positiv forskydning går mod højre.", "En positiv forskydning går mod højre. Først -2+9, derpå (7)−5. Største tal ligger længst til højre."],
    explanationDa: "En positiv forskydning går mod højre. Først -2+9, derpå (7)−5. Største tal ligger længst til højre.\nFacit: Efter første flytning: 7; Efter anden flytning: 2; Tegn: >",
  },
  {
    title: "Selvstændig opgave 2",
    promptDa: "Start ved -5 på tallinjen. Flyt 3 enheder til højre og derpå 4 til venstre. Skriv de to landingspunkter, og indsæt <, > eller = mellem -5 og -3.",
    fieldsAnswers: [-2, -6, "<"],
    hintsDa: ["En positiv forskydning går mod højre.", "En positiv forskydning går mod højre. Først -5+3, derpå (-2)−4. Største tal ligger længst til højre."],
    explanationDa: "En positiv forskydning går mod højre. Først -5+3, derpå (-2)−4. Største tal ligger længst til højre.\nFacit: Efter første flytning: -2; Efter anden flytning: -6; Tegn: <",
  },
  {
    title: "Selvstændig opgave 3",
    promptDa: "Start ved -6 på tallinjen. Flyt 7 enheder til højre og derpå 2 til venstre. Skriv de to landingspunkter, og indsæt <, > eller = mellem -6 og -7.",
    fieldsAnswers: [1, -1, ">"],
    hintsDa: ["En positiv forskydning går mod højre.", "En positiv forskydning går mod højre. Først -6+7, derpå (1)−2. Største tal ligger længst til højre."],
    explanationDa: "En positiv forskydning går mod højre. Først -6+7, derpå (1)−2. Største tal ligger længst til højre.\nFacit: Efter første flytning: 1; Efter anden flytning: -1; Tegn: >",
  },
  {
    title: "Selvstændig opgave 4",
    promptDa: "Start ved -3 på tallinjen. Flyt 8 enheder til højre og derpå 5 til venstre. Skriv de to landingspunkter, og indsæt <, > eller = mellem -3 og -8.",
    fieldsAnswers: [5, 0, ">"],
    hintsDa: ["En positiv forskydning går mod højre.", "En positiv forskydning går mod højre. Først -3+8, derpå (5)−5. Største tal ligger længst til højre."],
    explanationDa: "En positiv forskydning går mod højre. Først -3+8, derpå (5)−5. Største tal ligger længst til højre.\nFacit: Efter første flytning: 5; Efter anden flytning: 0; Tegn: >",
  },
  {
    title: "Selvstændig opgave 5",
    promptDa: "Start ved -7 på tallinjen. Flyt 4 enheder til højre og derpå 3 til venstre. Skriv de to landingspunkter, og indsæt <, > eller = mellem -7 og -4.",
    fieldsAnswers: [-3, -6, "<"],
    hintsDa: ["En positiv forskydning går mod højre.", "En positiv forskydning går mod højre. Først -7+4, derpå (-3)−3. Største tal ligger længst til højre."],
    explanationDa: "En positiv forskydning går mod højre. Først -7+4, derpå (-3)−3. Største tal ligger længst til højre.\nFacit: Efter første flytning: -3; Efter anden flytning: -6; Tegn: <",
  },
];

const REASONING_TASK = {
  title: "Selvstændig opgave 6",
  promptDa: "Temperaturen er -4 °C om morgenen og 7 °C senere. Forklar temperaturstigningen.",
  hintsDa: ["En positiv forskydning går mod højre.", "Skriv en konkret matematisk begrundelse, ikke kun et resultat."],
  explanationDa: "Stigningen er 7−(-4)=11 °C; fra negativ til positiv temperatur passeres nul.",
};

function movementContent(task: RestoredTask): InteractiveExerciseContent {
  const [first, second, sign] = task.fieldsAnswers;
  return {
    type: "interactive_exercise",
    kind: "structured_task",
    componentKey: "numberline",
    promptDa: task.promptDa,
    fields: [
      { label: "Efter første flytning", field: { kind: "rational", numerator: first, denominator: 1 } },
      { label: "Efter anden flytning", field: { kind: "rational", numerator: second, denominator: 1 } },
      { label: "Tegn", field: { kind: "categorical", accepted: [sign], caseInsensitive: true } },
    ],
    hintsDa: task.hintsDa,
    explanationDa: task.explanationDa,
  };
}

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, CATALOGUE_CODE)).limit(1);
  if (!lesson) throw new Error(`${CATALOGUE_CODE} not found`);

  const existing = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyRestored = existing.filter((b) => /^Selvstændig opgave \d+$/.test(b.titleDa ?? ""));
  if (alreadyRestored.length > 0) {
    throw new Error(`${alreadyRestored.length} "Selvstændig opgave N" block(s) already exist for ${CATALOGUE_CODE} — refusing to duplicate`);
  }

  const maxSortOrder = existing.reduce((max, b) => Math.max(max, b.sortOrder), 0);

  const rows = [
    ...TASKS.map((task, i) => ({
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: task.title,
      content: movementContent(task),
      sortOrder: maxSortOrder + 1 + i,
      publicationStatus: "published" as const,
    })),
    {
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: REASONING_TASK.title,
      content: {
        type: "interactive_exercise",
        kind: "structured_task",
        componentKey: "numberline",
        promptDa: REASONING_TASK.promptDa,
        fields: [{ label: "Begrundelse", field: { kind: "rubric" } }],
        hintsDa: REASONING_TASK.hintsDa,
        explanationDa: REASONING_TASK.explanationDa,
      } satisfies InteractiveExerciseContent,
      sortOrder: maxSortOrder + 1 + TASKS.length,
      publicationStatus: "published" as const,
    },
  ];

  console.log(`${CATALOGUE_CODE}: restoring ${rows.length} independent-practice blocks as a temporary bridge (pending family re-approval).`);
  if (dryRun) {
    console.log("[dry-run] no rows written.");
    return;
  }
  await db.insert(lessonContentBlocks).values(rows);
  console.log("Done.");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
