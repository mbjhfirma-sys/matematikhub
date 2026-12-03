/**
 * One-off data correction for the "PLATFORM-WIDE EDUCATIONAL EXPERIENCE AND
 * CONTENT QUALITY OVERHAUL" directive, section 5 ("remove technical
 * information from the student interface" — explicitly names
 * "HF-MAT-C-01-02-explore"-style identifiers as never allowed in an
 * ordinary educational title). `import-package-lesson.ts`'s `mapTask`
 * used to build every `structured_task` block's `titleDa` as
 * `"${titlePrefix}: ${task.id}"` (e.g. "Selvstændig opgave 2:
 * HF-MAT-C-04-05-independent-04") — a raw internal task identifier shown
 * as the primary visible label in the chapter sidebar's step list
 * (`ChapterPlayer.tsx`) and as the step-dot tooltip on the lesson page
 * (`LessonStepPath.tsx`). Confirmed via a direct database audit: 469
 * published `structured_task` blocks across 53 published lessons, 468 of
 * which matched this exact pattern (the 1 exception is a hand-authored
 * title from `seed-graph-task-10-09.ts`, already clean, left untouched).
 *
 * This script fixes the title text already stored in the database — it
 * does not touch `content`, `componentKey`, publication status, or
 * anything else. Deliberately NOT done by re-running `import-package-
 * lesson.ts`'s resync path: that would also demote all 53 lessons back
 * to draft pending re-review, a disproportionate side effect for what is
 * purely a stored-title fix. Idempotent: a title that no longer matches
 * the old pattern (because this script, or the now-fixed importer,
 * already produced it) is left untouched on a rerun.
 *
 * Usage: node --env-file=.env --import tsx tools/curriculum-pipeline/backfill-structured-task-titles.ts [--dry-run]
 */
import { eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessonContentBlocks } from "../../src/lib/db/schema";

const OLD_TITLE_PATTERN = /^(Løst eksempel|Udforsk|Guidet øvelse|Selvstændig opgave \d+): HF-MAT-C-\d{2}-\d{2}-\S+$/;

async function main() {
  const dryRun = process.argv.includes("--dry-run");

  const blocks = await db
    .select({ id: lessonContentBlocks.id, titleDa: lessonContentBlocks.titleDa, content: lessonContentBlocks.content })
    .from(lessonContentBlocks);

  const toFix = blocks.filter(
    (b) => b.content.type === "interactive_exercise" && b.content.kind === "structured_task" && b.titleDa && OLD_TITLE_PATTERN.test(b.titleDa),
  );

  console.log(`${toFix.length} structured_task block(s) have the old "prefix: raw-id" title pattern.`);

  for (const block of toFix) {
    const newTitle = block.titleDa!.split(": HF-MAT-C-")[0];
    console.log(`  ${dryRun ? "[dry-run] " : ""}${block.id}: "${block.titleDa}" -> "${newTitle}"`);
    if (!dryRun) {
      await db.update(lessonContentBlocks).set({ titleDa: newTitle }).where(eq(lessonContentBlocks.id, block.id));
    }
  }

  console.log(dryRun ? "\nDry run only — no rows written." : `\nUpdated ${toFix.length} row(s).`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
