/**
 * Imports one or more lessons from the supplied curriculum content package
 * (Mathhub_Complete_Curriculum_Package, ~/Downloads) into the real schema,
 * via the new `structured_task` interactive_exercise kind and the generic
 * answer-field grader (src/lib/curriculum-pipeline/answer-kinds.ts).
 *
 * Takes an explicit list of catalogue codes on the command line — never
 * "all 287" in one call, per the master prompt's own "controlled batches"
 * instruction. Idempotent per lesson (resyncs its own structured_task
 * blocks on rerun rather than duplicating them) and reconciles rather than
 * overwrites any other kind of prior hand-authored exercise for the same
 * lesson (e.g. HF-MAT-C-05-06's own equation_steps).
 *
 * Imports all 9 tasks per lesson (worked example + exploration + guided +
 * 6 independent — verify.py's own check: len(tasks)==9) as structured_task
 * blocks, through one generic multi-field UI, not yet a bespoke visual per
 * component_key (23 distinct ones exist — see StructuredTaskExercise.tsx's
 * own comment).
 *
 * v2 (2026-11-29): submitted for review, not published directly. The
 * package's own README says every lesson is "a draft pending review" and
 * should stay "unpublished until reviewed" — v1 published right after the
 * deterministic gate anyway, which this repo's own code comment already
 * admitted was not the same claim as "reviewed." That gap is now closed:
 * this gate still blocks mathematically/structurally broken content, but a
 * human reviewer must call approveAndPublish (src/lib/curriculum-pipeline/
 * status.ts) before a package-imported lesson reaches students, exactly
 * like the equation_steps AI-generation pipeline already requires. The 11
 * lessons imported under v1 were left published as-is — not retroactively
 * touched by this version bump, a deliberate, narrower scope; see
 * MATHHUB_GAP_ANALYSIS.md.
 *
 * v3 (platform-wide quality directive): `titleDa` no longer appends the
 * package's internal `task.id` — that leaked a raw developer identifier
 * (e.g. "HF-MAT-C-04-05-independent-04") straight into the student-facing
 * step sidebar and step-dot tooltip. The 468 already-imported blocks with
 * the old pattern were backfilled in place by
 * `tools/curriculum-pipeline/backfill-structured-task-titles.ts`, not by
 * re-running this importer (which would also demote all 53 lessons back
 * to draft pending re-review — a disproportionate side effect for a
 * title-only fix).
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/import-package-lesson.ts HF-MAT-C-05-06 HF-MAT-C-02-01 ...
 */
import { readFileSync } from "node:fs";
import { eq, and, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, type InteractiveExerciseContent } from "../../src/lib/db/schema";
import { validateInteractiveExerciseContent } from "../../src/lib/curriculum-pipeline/validate";
import { submitForReview } from "../../src/lib/curriculum-pipeline/status";
import type { AnswerField } from "../../src/lib/curriculum-pipeline/answer-kinds";

const PKG = "/Users/magnus1970/Downloads/Mathhub_Complete_Curriculum_Package";
const IMPORTER_VERSION = "package-import-v2";

type PackageField = Record<string, unknown> & { kind: string };
type PackageTask = {
  id: string;
  role: string;
  prompt_da: string;
  input_fields: PackageField[];
  hints_da: string[];
  worked_solution_da: string;
};

function mapField(f: PackageField): AnswerField {
  switch (f.kind) {
    case "rational":
      return { kind: "rational", numerator: f.numerator as number, denominator: f.denominator as number };
    case "decimal":
      return {
        kind: "decimal",
        expected: f.expected as number,
        decimalPlaces: f.decimal_places as number,
        absoluteTolerance: f.absolute_tolerance as number,
      };
    case "expression":
      // The package authors `expected` as a Python/SymPy string (e.g.
      // "x**7") for its own verify.py (sp.sympify) — not what our grader
      // parses. Every expression field also carries a pre-rendered `latex`
      // string ("x^{7}") for exactly this purpose; use that instead of
      // re-deriving it, confirmed present on all 544 expression fields in
      // the package.
      return { kind: "expression", expected: f.latex as string };
    case "equation":
      // lhs/rhs are plain SymPy strings too, but never contain sqrt/log (by
      // inspection of the full package) — only "**" for powers, so a
      // straight substitution suffices without needing a pre-rendered latex
      // field (equation fields don't carry one).
      return {
        kind: "equation",
        lhs: (f.lhs as string).replace(/\*\*/g, "^"),
        rhs: (f.rhs as string).replace(/\*\*/g, "^"),
        allowSideSwap: true,
      };
    case "categorical":
      return { kind: "categorical", accepted: f.accepted as string[], caseInsensitive: Boolean(f.case_insensitive) };
    case "ordered_list":
      return { kind: "ordered_list", expected: (f.expected as PackageField[]).map(mapField) };
    case "unordered_set":
      return { kind: "unordered_set", expected: (f.expected as PackageField[]).map(mapField) };
    case "rubric":
      return { kind: "rubric" };
    default:
      throw new Error(`unknown answer field kind: ${f.kind}`);
  }
}

function mapTask(task: PackageTask, componentKey: string, titlePrefix: string): { titleDa: string; content: InteractiveExerciseContent } {
  // `titlePrefix` alone ("Løst eksempel", "Udforsk", "Guidet øvelse",
  // "Selvstændig opgave N") is a natural Danish, student-meaningful title
  // on its own. Appending the package's internal `task.id` (e.g.
  // "HF-MAT-C-04-05-independent-04") used to leak a raw developer
  // identifier straight into the step sidebar and step-dot tooltip —
  // exactly the kind of exposed implementation detail the platform-wide
  // quality directive calls out by name. `task.id` is not stored anywhere
  // in `content` below either — nothing here keeps a reference to it.
  return {
    titleDa: titlePrefix,
    content: {
      type: "interactive_exercise",
      kind: "structured_task",
      componentKey,
      promptDa: task.prompt_da,
      fields: task.input_fields.map((f) => ({ label: f.label as string, field: mapField(f) })),
      hintsDa: task.hints_da,
      explanationDa: task.worked_solution_da,
    },
  };
}

type PackageData = { lessons: { id: string; teaching_blocks: unknown[] }[] };

async function processLesson(catalogueCode: string, pkg: PackageData): Promise<{ ok: boolean; count: number }> {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) {
    console.error(`  SKIP ${catalogueCode}: not found in the database`);
    return { ok: false, count: 0 };
  }

  const pkgLesson = pkg.lessons.find((l) => l.id === catalogueCode);
  if (!pkgLesson) {
    console.error(`  SKIP ${catalogueCode}: not found in the supplied package's curriculum.json`);
    return { ok: false, count: 0 };
  }

  const blocks = pkgLesson.teaching_blocks as Array<Record<string, unknown>>;
  const [, , workedBlock, explorationBlock, guidedBlock, independentBlock] = blocks;
  const componentKey = explorationBlock.component_key as string;

  // All 9 tasks per lesson (verify.py's own check: len(tasks)==9) — worked
  // example included: in this package it's an active graded task (role
  // "worked"), the same shape as the others, not a passive read-only demo.
  const exercises = [
    mapTask(workedBlock.task as PackageTask, componentKey, "Løst eksempel"),
    mapTask(explorationBlock.scenario as PackageTask, componentKey, "Udforsk"),
    mapTask(guidedBlock.task as PackageTask, componentKey, "Guidet øvelse"),
    ...(independentBlock.tasks as PackageTask[]).map((t, i) => mapTask(t, componentKey, `Selvstændig opgave ${i + 1}`)),
  ];

  console.log(`Mapped ${exercises.length} structured_task exercises for ${catalogueCode} (component: ${componentKey})`);

  const allIssues: string[] = [];
  for (const ex of exercises) {
    const result = validateInteractiveExerciseContent(ex.content);
    if (!result.valid) {
      allIssues.push(...result.issues.map((i) => `${ex.titleDa} — ${i.field}: ${i.message}`));
    }
  }
  if (allIssues.length > 0) {
    console.error(`  FAIL ${catalogueCode}: ${allIssues.length} validation issue(s), nothing imported:`);
    for (const issue of allIssues) console.error(`    - ${issue}`);
    return { ok: false, count: 0 };
  }

  // Idempotent on the package's own content: re-running this for the same
  // lesson resyncs (delete-then-reinsert) only the structured_task blocks
  // this script itself produces, rather than growing duplicates on every
  // run. Separately, it preserves any OTHER kind of prior hand-authored
  // exercise (e.g. HF-MAT-C-05-06's own equation_steps) untouched — that's
  // real, already-verified work from a different authoring path, not
  // something to silently discard just because richer content is now
  // available for the same lesson.
  //
  // Side effect worth knowing, not hidden: since v2 inserts as draft (see
  // this file's top comment), resyncing one of the 11 lessons imported
  // under v1 will replace its currently-published blocks with a new draft
  // version awaiting review — i.e. it demotes it back out of "published"
  // until re-approved. That's a real, deliberate consequence of closing the
  // review-gate gap, not a bug — but it means rerunning this tool is no
  // longer a content-only operation for an already-live lesson.
  const existingBlocks = await db
    .select()
    .from(lessonContentBlocks)
    .where(and(eq(lessonContentBlocks.lessonId, lesson.id), inArray(lessonContentBlocks.blockType, ["interactive_exercise"])));
  const existingPackageBlockIds = existingBlocks
    .filter((b) => b.content.type === "interactive_exercise" && b.content.kind === "structured_task")
    .map((b) => b.id);
  const existingOtherBlocks = existingBlocks.filter((b) => !existingPackageBlockIds.includes(b.id));

  if (existingPackageBlockIds.length > 0) {
    await db.delete(lessonContentBlocks).where(inArray(lessonContentBlocks.id, existingPackageBlockIds));
    console.log(`Resyncing: removed ${existingPackageBlockIds.length} previously-imported structured_task block(s) before reinserting.`);
  }
  if (existingOtherBlocks.length > 0) {
    console.log(
      `NOTE: ${catalogueCode} already has ${existingOtherBlocks.length} interactive_exercise block(s) from prior ` +
        `hand-authoring (not this package) — appending the package's ${exercises.length} alongside them, not replacing.`,
    );
  }
  const startSortOrder = existingOtherBlocks.reduce((max, b) => Math.max(max, b.sortOrder), 0) + 1;

  // Draft, not published: the deterministic gate above blocks
  // mathematically/structurally broken content, but per the package's own
  // README ("every lesson is a draft pending review") a human must still
  // call approveAndPublish before this reaches students — see this file's
  // top comment (v2).
  await db.insert(lessonContentBlocks).values(
    exercises.map((ex, i) => ({
      lessonId: lesson.id,
      blockType: "interactive_exercise" as const,
      titleDa: ex.titleDa,
      content: ex.content,
      sortOrder: startSortOrder + i,
      publicationStatus: "draft" as const,
    })),
  );
  await submitForReview(lesson.id, IMPORTER_VERSION);

  console.log(`  OK ${catalogueCode}: imported ${exercises.length} structured_task blocks (component: ${componentKey}), submitted for review`);
  return { ok: true, count: exercises.length };
}

async function main() {
  const codes = process.argv.slice(2);
  if (codes.length === 0) {
    console.error("Usage: import-package-lesson.ts HF-MAT-C-XX-YY [HF-MAT-C-XX-YY ...]");
    process.exit(1);
  }

  const pkg = JSON.parse(readFileSync(`${PKG}/curriculum.json`, "utf-8")) as PackageData;
  console.log(`Loaded package: ${pkg.lessons.length} lessons available.\n`);

  let okCount = 0;
  let totalTasks = 0;
  for (const code of codes) {
    const result = await processLesson(code, pkg);
    if (result.ok) {
      okCount++;
      totalTasks += result.count;
    }
  }

  console.log(`\n--- Batch summary ---`);
  console.log(`${okCount}/${codes.length} lessons imported successfully, ${totalTasks} structured_task exercises total.`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
