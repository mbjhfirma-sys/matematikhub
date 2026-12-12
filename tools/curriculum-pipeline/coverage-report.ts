/**
 * Automated, machine-readable per-lesson curriculum coverage report —
 * engineering-efficiency-and-architecture-correction directive §6:
 * "track all 287 lessons individually... distinguish correctly between
 * implementation, approval, publication and actual educational
 * completeness."
 *
 * Deliberately reports ONLY what can be checked deterministically from
 * code/database state — never a human-judgment dimension masquerading as
 * an automated one. Two dimensions the directive itself names
 * (notation quality, browser-verified visual richness) are NOT in this
 * report for exactly that reason: see `NOT_COVERED` below, printed every
 * run so a reader never mistakes this report's silence on them for a
 * passing grade.
 *
 * A lesson is never collapsed into one "done" boolean — `pipelineStage`
 * (implementation/publication state), `approvedFamilyId` (approval
 * state), and the individual block-presence booleans are kept as
 * separate fields precisely so "approved" is never read as "complete."
 *
 * Usage:
 *   node --env-file=.env --import tsx tools/curriculum-pipeline/coverage-report.ts [--out <path>]
 *   (default output: docs/mathhub-master-prompt/curriculum-coverage-report.json)
 */
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { eq, inArray } from "drizzle-orm";
import { db } from "../../src/lib/db";
import { lessons, lessonContentBlocks, lessonContentBlockCompletions } from "../../src/lib/db/schema";
import { getLessonContextOrNull } from "../../src/lib/exercise-generation/lesson-contexts";
import { hasFamily, getFamily } from "../../src/lib/exercise-generation/registry";
import { registerAllFamilies } from "../../src/lib/exercise-generation/families/index";
import { getFamilyApprovalStatus } from "../../src/lib/exercise-generation/family-approval";
import { isFamilyEligibleForLesson } from "../../src/lib/exercise-generation/family-eligibility";
import { getLessonPipelineStage, type PipelineStage } from "../../src/lib/curriculum-pipeline/status";
import { DYNAMIC_WIDGET_LESSON_CODES } from "../../src/lib/lessons/dynamic-widget-kinds";

const MANIFEST_PATH = path.join(__dirname, "../data/hf-matematik-c-287.json");
type ManuscriptEntry = { videoId: string; hovedemneNr: number; hovedemne: string; underemne: string };

const NOT_COVERED = [
  "Danish text/notation quality (requires human or Claude-Code-review reading of the actual prompts/explanations)",
  "Whether the real interactive visual is genuinely pedagogically appropriate, not just present (requires an actual browser check)",
  "Whether a published lesson's content is actually GOOD (correct per math-verification is covered elsewhere; 'good teaching' is not a boolean this script can produce)",
] as const;

const DYNAMIC_WIDGET_LESSON_CODE_SET = new Set(DYNAMIC_WIDGET_LESSON_CODES);

type LessonReport = {
  catalogueCode: string;
  hovedemneNr: number;
  hovedemne: string;
  underemne: string;
  hasLessonContext: boolean;
  compatibleFamilyIds: string[];
  approvedFamilyId: string | null;
  hasMisconceptionHook: boolean;
  /** engineering-efficiency-and-architecture-correction directive §7: a
   * lesson can be fully functional for real students (worked example +
   * reasoning check + a live `generated_practice` step) while
   * `pipelineStage` still reads "unprocessed", because that field only
   * ever recognizes the OLDER static interactive_exercise/interactive_
   * explore block model (confirmed directly: `getDynamicActivityBlocks`
   * synthesizes the practice step at request time, with NO corresponding
   * database row for `getLessonPipelineStage` to ever find). This field
   * is the honest, separate signal for the dynamic-family path — never
   * folded into `pipelineStage` itself, so neither one can be
   * misread as the other. */
  hasDynamicWidgetWired: boolean;
  pipelineStage: PipelineStage;
  blockTypesPresent: string[];
  hasWorkedExample: boolean;
  hasReasoningCheck: boolean;
  studentCompletionCount: number;
};

async function buildLessonReport(entry: ManuscriptEntry): Promise<LessonReport> {
  const context = getLessonContextOrNull(entry.videoId);

  let approvedFamilyId: string | null = null;
  let hasMisconceptionHook = false;
  if (context) {
    for (const familyId of context.compatibleFamilyIds) {
      if (!hasFamily(familyId)) continue;
      const family = getFamily(familyId);
      if (!isFamilyEligibleForLesson(family, entry.videoId)) continue;
      const status = await getFamilyApprovalStatus(familyId, family.generatorVersion);
      if (status === "approved") {
        approvedFamilyId = familyId;
        hasMisconceptionHook = !!family.buildMisconceptionFeedbackDa;
        break;
      }
    }
  }

  const [lesson] = await db.select().from(lessons).where(eq(lessons.catalogueCode, entry.videoId)).limit(1);
  let pipelineStage: PipelineStage = "unprocessed";
  let blockTypesPresent: string[] = [];
  let hasWorkedExample = false;
  let hasReasoningCheck = false;
  let studentCompletionCount = 0;

  if (lesson) {
    pipelineStage = await getLessonPipelineStage(lesson.id);
    const blocks = await db.select().from(lessonContentBlocks).where(eq(lessonContentBlocks.lessonId, lesson.id));
    blockTypesPresent = [...new Set(blocks.map((b) => b.blockType))].sort();
    hasWorkedExample = blocks.some((b) => b.blockType === "worked_example" || b.titleDa === "Løst eksempel");
    hasReasoningCheck = blocks.some((b) => b.titleDa === "Forstå hvorfor");

    if (blocks.length > 0) {
      const completions = await db
        .select()
        .from(lessonContentBlockCompletions)
        .where(inArray(lessonContentBlockCompletions.blockId, blocks.map((b) => b.id)));
      studentCompletionCount = completions.length;
    }
  }

  return {
    catalogueCode: entry.videoId,
    hovedemneNr: entry.hovedemneNr,
    hovedemne: entry.hovedemne,
    underemne: entry.underemne,
    hasLessonContext: !!context,
    compatibleFamilyIds: context?.compatibleFamilyIds ?? [],
    approvedFamilyId,
    hasMisconceptionHook,
    hasDynamicWidgetWired: DYNAMIC_WIDGET_LESSON_CODE_SET.has(entry.videoId),
    pipelineStage,
    blockTypesPresent,
    hasWorkedExample,
    hasReasoningCheck,
    studentCompletionCount,
  };
}

/** A lesson a real student can genuinely learn from and practice right
 * now — worked example, a reasoning check, AND either the legacy
 * "published" pipeline stage or a live dynamic-family widget. Computed
 * here (not stored) so it can never silently drift from the three
 * underlying fields it reads. */
function isFunctionallyReady(r: LessonReport): boolean {
  return r.hasWorkedExample && r.hasReasoningCheck && (r.pipelineStage === "published" || (r.hasDynamicWidgetWired && !!r.approvedFamilyId));
}

function summarize(reports: LessonReport[]) {
  const byChapter = new Map<string, { total: number; hasContext: number; hasApprovedFamily: number; published: number; functionallyReady: number }>();
  for (const r of reports) {
    const key = `${String(r.hovedemneNr).padStart(2, "0")} ${r.hovedemne}`;
    const entry = byChapter.get(key) ?? { total: 0, hasContext: 0, hasApprovedFamily: 0, published: 0, functionallyReady: 0 };
    entry.total += 1;
    if (r.hasLessonContext) entry.hasContext += 1;
    if (r.approvedFamilyId) entry.hasApprovedFamily += 1;
    if (r.pipelineStage === "published") entry.published += 1;
    if (isFunctionallyReady(r)) entry.functionallyReady += 1;
    byChapter.set(key, entry);
  }
  return byChapter;
}

async function main() {
  registerAllFamilies();
  const outArgIndex = process.argv.indexOf("--out");
  const outPath = outArgIndex >= 0 ? process.argv[outArgIndex + 1] : path.join(__dirname, "../../docs/mathhub-master-prompt/curriculum-coverage-report.json");

  const manifest: ManuscriptEntry[] = JSON.parse(readFileSync(MANIFEST_PATH, "utf-8"));
  const reports: LessonReport[] = [];
  for (const entry of manifest.sort((a, b) => a.videoId.localeCompare(b.videoId))) {
    reports.push(await buildLessonReport(entry));
  }

  const generatedAt = new Date().toISOString();
  writeFileSync(outPath, JSON.stringify({ generatedAt, notCoveredByThisReport: NOT_COVERED, lessons: reports }, null, 2));

  const byChapter = summarize(reports);
  console.log(`Curriculum coverage report written to ${outPath} (${reports.length} lessons).\n`);
  console.log("Chapter | context | approved family | published (legacy) | functionally ready (worked example + reasoning check + real practice)");
  for (const [chapter, s] of [...byChapter.entries()].sort()) {
    console.log(`${chapter}: ${s.hasContext}/${s.total} context, ${s.hasApprovedFamily}/${s.total} approved family, ${s.published}/${s.total} published, ${s.functionallyReady}/${s.total} functionally ready`);
  }
  const totals = reports.reduce(
    (acc, r) => ({
      hasContext: acc.hasContext + (r.hasLessonContext ? 1 : 0),
      hasApprovedFamily: acc.hasApprovedFamily + (r.approvedFamilyId ? 1 : 0),
      published: acc.published + (r.pipelineStage === "published" ? 1 : 0),
      functionallyReady: acc.functionallyReady + (isFunctionallyReady(r) ? 1 : 0),
    }),
    { hasContext: 0, hasApprovedFamily: 0, published: 0, functionallyReady: 0 },
  );
  console.log(
    `\nTOTAL: ${totals.hasContext}/287 context, ${totals.hasApprovedFamily}/287 approved family, ${totals.published}/287 published (legacy pipeline stage), ${totals.functionallyReady}/287 functionally ready for a real student.`,
  );
  console.log("\nDimensions this report does NOT cover (see notCoveredByThisReport in the JSON):");
  for (const n of NOT_COVERED) console.log(`  - ${n}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
