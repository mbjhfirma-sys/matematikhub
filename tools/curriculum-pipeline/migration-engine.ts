/**
 * Shared Priority G curriculum-migration engine — engineering-efficiency-
 * and-architecture-correction directive §3: `migrate-batch-g1.ts` through
 * `g6.ts` each hand-rolled a byte-identical copy of this exact safety-
 * validation + mutation + dry-run-reporting logic (confirmed directly,
 * not assumed — `diff`'d identical across all six before this file was
 * written). Extracted here once; each batch script is now only its own
 * `FIXES` array (lesson-specific content/configuration) plus one call
 * into `runMigrationBatch`.
 *
 * What stays per-batch, deliberately: the `FIXES` array itself (genuinely
 * lesson-specific worked examples and reasoning checks — never
 * generalized into data this engine would have to understand), and the
 * historical script files themselves (kept, not deleted, for
 * auditability — each is still independently runnable and still the
 * literal record of what batch did what).
 *
 * Safety invariants (unchanged from the original, duplicated version):
 * - A family must be `"approved"` before its lesson is touched.
 * - A lesson must have exactly 1 "Løst eksempel" + 6 "Selvstændig opgave
 *   N" blocks — any other shape is refused, never assumed.
 * - A lesson already carrying a "Forstå hvorfor" block is refused outright
 *   (never assume a prior partial run's shape is safe to continue from).
 * - Any existing `lessonContentBlockCompletions` row on a touched block
 *   refuses that lesson — real student history is never overwritten.
 *
 * Each lesson is processed independently — one lesson's refusal/failure
 * never blocks or rolls back another's in the same batch (recoverable-by-
 * construction: a skipped lesson is simply re-run, unaffected by its
 * neighbors, the next time this same batch script is invoked).
 *
 * Usage (inside a batch script):
 *   runMigrationBatch(FIXES);
 */
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";

export type KnowledgeCheckOption = { id: string; textDa: string; isCorrect: boolean };
export type LessonFix = {
  catalogueCode: string;
  familyId: string;
  generatorVersion: string;
  workedExample: { problemDa: string; bodyDa: string };
  reasoningCheck: { promptDa: string; options: KnowledgeCheckOption[]; explanationDa: string };
};

type VerifiedLesson = {
  lessonId: string;
  workedExample: typeof lessonContentBlocks.$inferSelect;
  toDelete: (typeof lessonContentBlocks.$inferSelect)[];
};

export async function checkLesson(fix: LessonFix): Promise<{ ok: true; verified: VerifiedLesson } | { ok: false; reason: string }> {
  const familyStatus = await getFamilyApprovalStatus(fix.familyId, fix.generatorVersion);
  if (familyStatus !== "approved") {
    return { ok: false, reason: `${fix.familyId}@${fix.generatorVersion} is "${familyStatus}", not "approved"` };
  }

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, fix.catalogueCode)).limit(1);
  if (!lesson) return { ok: false, reason: "lesson not found" };

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const workedExample = blocks.find((b) => b.titleDa === "Løst eksempel");
  const toDelete = blocks.filter((b) => /^Selvstændig opgave \d+$/.test(b.titleDa ?? ""));
  const alreadyFixed = blocks.some((b) => b.titleDa === "Forstå hvorfor");

  if (alreadyFixed) return { ok: false, reason: 'already has a "Forstå hvorfor" block — refusing to assume pre-fix shape' };
  if (!workedExample || toDelete.length !== 6) {
    return { ok: false, reason: `unexpected block shape (workedExample=${!!workedExample}, toDelete=${toDelete.length}, expected 6)` };
  }

  const touchedIds = [workedExample.id, ...toDelete.map((b) => b.id)];
  const existingCompletions = await db.select().from(lessonContentBlockCompletions).where(inArray(lessonContentBlockCompletions.blockId, touchedIds));
  if (existingCompletions.length > 0) {
    return { ok: false, reason: `${existingCompletions.length} completion row(s) exist on touched blocks — refusing to touch real student history` };
  }

  return { ok: true, verified: { lessonId: lesson.id, workedExample, toDelete } };
}

export async function processLesson(fix: LessonFix): Promise<{ ok: boolean; reason?: string }> {
  const checked = await checkLesson(fix);
  if (!checked.ok) return checked;
  const { lessonId, workedExample, toDelete } = checked.verified;

  // engineering-efficiency-and-architecture-correction directive §4: these
  // three writes used to run as separate, sequential statements — a crash
  // or dropped connection between them could leave a lesson with its
  // worked example already converted but NEITHER the new reasoning block
  // NOR the old "Selvstændig opgave" blocks (a genuinely broken, half-
  // migrated lesson a student could load mid-failure). `db.batch(...)` is
  // this project's Neon HTTP driver's own non-interactive-transaction
  // primitive (`drizzle-orm/neon-http`'s own `db.transaction()` throws
  // "No transactions support in neon-http driver" — confirmed directly
  // against the installed driver, not assumed; `.batch()` exists
  // specifically because of that limitation, and executes every query
  // inside one real Postgres BEGIN/COMMIT via a single HTTP round trip).
  // All three queries' parameters are already fully known from `checked`
  // before this call — none depends on another's result — which is
  // exactly what the non-interactive batch form requires.
  await db.batch([
    db
      .update(lessonContentBlocks)
      .set({
        blockType: "worked_example",
        content: { type: "worked_example", problemDa: fix.workedExample.problemDa, bodyDa: fix.workedExample.bodyDa },
      })
      .where(eq(lessonContentBlocks.id, workedExample.id)),
    db.insert(lessonContentBlocks).values({
      lessonId,
      blockType: "knowledge_check",
      titleDa: "Forstå hvorfor",
      content: {
        type: "knowledge_check",
        promptDa: fix.reasoningCheck.promptDa,
        options: fix.reasoningCheck.options,
        explanationDa: fix.reasoningCheck.explanationDa,
      },
      sortOrder: workedExample.sortOrder + 1,
      publicationStatus: "published",
    }),
    db.delete(lessonContentBlocks).where(inArray(lessonContentBlocks.id, toDelete.map((b) => b.id))),
  ]);

  return { ok: true };
}

/**
 * Second mode (architecture-correction continuation directive §8: "group
 * lessons by shared interaction capabilities... prioritize lessons already
 * possessing approved families and real manuscript-derived contexts"): a
 * lesson that was NEVER seeded with the old generic template at all (only
 * a `video` block — true for 226 of 287 lessons, confirmed by
 * `status-report.ts`) needs its worked example and reasoning check
 * INSERTED fresh, not converted from an existing block. Distinct safety
 * shape from `LessonFix` above on purpose: refuses any lesson that
 * already has a worked_example or "Forstå hvorfor" block (never assume
 * it's safe to add a second one), and still refuses on any existing
 * completion row, even though a lesson at this stage realistically can't
 * have one yet (no widget was ever wired to generate one) — the same
 * never-trust-it-by-construction discipline as `checkLesson` above.
 *
 * This only authors the CONTENT. Wiring `familyId`'s widget into
 * `DYNAMIC_LESSON_WIDGETS` (`src/components/lessons/dynamic-lesson-
 * widgets.ts`) is a separate, deliberate code change — never done here —
 * since which widget component fits is a per-family judgment call, not
 * something this generic engine should guess.
 */
export type FreshLessonSeed = {
  catalogueCode: string;
  familyId: string;
  generatorVersion: string;
  workedExample: { problemDa: string; bodyDa: string };
  reasoningCheck: { promptDa: string; options: KnowledgeCheckOption[]; explanationDa: string };
};

type VerifiedFreshLesson = { lessonId: string; nextSortOrder: number };

export async function checkFreshLesson(seed: FreshLessonSeed): Promise<{ ok: true; verified: VerifiedFreshLesson } | { ok: false; reason: string }> {
  const familyStatus = await getFamilyApprovalStatus(seed.familyId, seed.generatorVersion);
  if (familyStatus !== "approved") {
    return { ok: false, reason: `${seed.familyId}@${seed.generatorVersion} is "${familyStatus}", not "approved"` };
  }

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, seed.catalogueCode)).limit(1);
  if (!lesson) return { ok: false, reason: "lesson not found" };

  const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
  const alreadyHasWorkedExample = blocks.some((b) => b.blockType === "worked_example" || b.titleDa === "Løst eksempel");
  const alreadyHasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");
  if (alreadyHasWorkedExample || alreadyHasReasoningCheck) {
    return { ok: false, reason: `already has real content (workedExample=${alreadyHasWorkedExample}, reasoningCheck=${alreadyHasReasoningCheck}) — refusing to assume it is safe to add more` };
  }

  const existingCompletions = await db
    .select()
    .from(lessonContentBlockCompletions)
    .where(inArray(lessonContentBlockCompletions.blockId, blocks.map((b) => b.id)));
  if (existingCompletions.length > 0) {
    return { ok: false, reason: `${existingCompletions.length} completion row(s) already exist on this lesson's blocks — refusing to touch real student history` };
  }

  const nextSortOrder = (blocks.length ? Math.max(...blocks.map((b) => b.sortOrder)) : 0) + 1;
  return { ok: true, verified: { lessonId: lesson.id, nextSortOrder } };
}

export async function processFreshLesson(seed: FreshLessonSeed): Promise<{ ok: boolean; reason?: string }> {
  const checked = await checkFreshLesson(seed);
  if (!checked.ok) return checked;
  const { lessonId, nextSortOrder } = checked.verified;

  await db.batch([
    db.insert(lessonContentBlocks).values({
      lessonId,
      blockType: "worked_example",
      titleDa: "Løst eksempel",
      content: { type: "worked_example", problemDa: seed.workedExample.problemDa, bodyDa: seed.workedExample.bodyDa },
      sortOrder: nextSortOrder,
      publicationStatus: "published",
    }),
    db.insert(lessonContentBlocks).values({
      lessonId,
      blockType: "knowledge_check",
      titleDa: "Forstå hvorfor",
      content: {
        type: "knowledge_check",
        promptDa: seed.reasoningCheck.promptDa,
        options: seed.reasoningCheck.options,
        explanationDa: seed.reasoningCheck.explanationDa,
      },
      sortOrder: nextSortOrder + 1,
      publicationStatus: "published",
    }),
  ]);

  return { ok: true };
}

/** Same dry-run/real-run/argv-driven shape as `runMigrationBatch`, for
 * `FreshLessonSeed`s instead of `LessonFix`es. */
export function runFreshLessonSeedBatch(seeds: FreshLessonSeed[]): void {
  async function main() {
    const dryRun = process.argv.includes("--dry-run");
    registerAllFamilies();

    for (const seed of seeds) {
      if (dryRun) {
        const checked = await checkFreshLesson(seed);
        if (checked.ok) {
          console.log(`[dry-run] OK ${seed.catalogueCode}: would insert 1 worked_example + 1 "Forstå hvorfor" reasoning block. No rows written.`);
        } else {
          console.error(`[dry-run] SKIP ${seed.catalogueCode}: ${checked.reason}`);
        }
        continue;
      }
      const result = await processFreshLesson(seed);
      if (result.ok) {
        console.log(`  OK ${seed.catalogueCode}: inserted worked_example + "Forstå hvorfor" reasoning block.`);
      } else {
        console.error(`  SKIP ${seed.catalogueCode}: ${result.reason}`);
      }
    }
  }

  main()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}

/**
 * Entry point a batch script calls directly — reads `--dry-run` off
 * `process.argv` and exits the process itself (`process.exit(0)` on
 * completion, `process.exit(1)` on an uncaught error), exactly as every
 * duplicated copy of this logic already did.
 */
export function runMigrationBatch(fixes: LessonFix[]): void {
  async function main() {
    const dryRun = process.argv.includes("--dry-run");
    registerAllFamilies();

    for (const fix of fixes) {
      if (dryRun) {
        const checked = await checkLesson(fix);
        if (checked.ok) {
          console.log(`[dry-run] OK ${fix.catalogueCode}: would convert "Løst eksempel" to worked_example, add 1 "Forstå hvorfor" reasoning block, delete 6 "Selvstændig opgave" blocks. No rows written.`);
        } else {
          console.error(`[dry-run] SKIP ${fix.catalogueCode}: ${checked.reason}`);
        }
        continue;
      }
      const result = await processLesson(fix);
      if (result.ok) {
        console.log(`  OK ${fix.catalogueCode}: worked example -> real worked_example; deleted 6 redundant blocks; added 1 reasoning block.`);
      } else {
        console.error(`  SKIP ${fix.catalogueCode}: ${result.reason}`);
      }
    }
  }

  main()
    .then(() => process.exit(0))
    .catch((err) => {
      console.error(err);
      process.exit(1);
    });
}
