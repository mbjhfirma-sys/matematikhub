/**
 * The curriculum pipeline's own status report — the "identify unprocessed /
 * draft / validation failures / awaiting review / published" requirement,
 * as a script (no admin UI built yet; this is explicitly an acceptable form
 * per the brief: "whether through scripts, an administrative interface, or
 * a combination of both").
 *
 * Usage:
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/status-report.ts [catalogueCodePrefix]
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/status-report.ts --detail HF-MAT-C-05-07
 */
import { and, desc, eq } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, reviewDecisions } from "../../src/lib/db/schema";
import { getLessonPipelineStage, getPipelineStatusReport } from "../../src/lib/curriculum-pipeline/status";

async function showDetail(catalogueCode: string) {
  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  if (!lesson) {
    console.log(`${catalogueCode}: not found`);
    return;
  }
  const stage = await getLessonPipelineStage(lesson.id);
  console.log(`${catalogueCode} (${lesson.titleDa}) — stage: ${stage}`);

  const decisions = await db
    .select()
    .from(reviewDecisions)
    .where(and(eq(reviewDecisions.targetType, "lesson"), eq(reviewDecisions.targetId, lesson.id)))
    .orderBy(desc(reviewDecisions.decidedAt));
  if (decisions.length === 0) {
    console.log("  (no review_decisions history)");
    return;
  }
  for (const d of decisions) {
    console.log(`  [${d.decidedAt.toISOString()}] ${d.reviewer} -> ${d.decision}`);
    if (d.notes) console.log(`    ${d.notes}`);
  }
}

async function main() {
  const args = process.argv.slice(2);
  if (args[0] === "--detail" && args[1]) {
    await showDetail(args[1]);
    return;
  }

  // Defaults to the HF-C curriculum specifically, not every row in
  // `lessons` — that table also holds the pre-existing Practice system's
  // own lessons (A01, A02, A06, D06, F06, Q01-Q03, R02...), which predate
  // this pipeline, use a different content mechanism entirely (Practice's
  // own question_versions, not lesson_content_blocks), and are out of this
  // master prompt's stated scope. Reporting them as "unprocessed" would be
  // real, confirmed noise (caught by actually running this report).
  const prefix = args[0] ?? "HF-MAT-C-";
  const report = await getPipelineStatusReport(prefix);
  console.log(`Pipeline status for lessons matching "${prefix}":`);
  console.log(JSON.stringify(report, null, 2));

  if (report.validation_failed > 0 || report.awaiting_review > 0) {
    console.log(`\nRun with --detail <catalogueCode> to see a specific lesson's review history.`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
