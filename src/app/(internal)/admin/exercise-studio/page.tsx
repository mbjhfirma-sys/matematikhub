import Link from "next/link";
import { ImageIcon } from "lucide-react";
import { inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema";
import { getLessonPipelineStage } from "@/lib/curriculum-pipeline/status";
import { getLessonContextOrNull } from "@/lib/exercise-generation/lesson-contexts";
import { hasFamily, getFamily } from "@/lib/exercise-generation/registry";
import { registerAllFamilies } from "@/lib/exercise-generation/families/index";
import { getFamilyApprovalStatus, getLatestFamilyApprovalRecord } from "@/lib/exercise-generation/family-approval";
import { getManuscriptManifest, groupByChapter } from "@/lib/exercise-studio/manifest";
import { ExerciseStudioBrowser, type BrowserChapter } from "@/components/exercise-studio/ExerciseStudioBrowser";

registerAllFamilies();

/**
 * Exercise Studio v1 — a READ-ONLY inspector over the real curriculum data
 * (master prompt item 5): all 287 lessons, grouped by chapter, each showing
 * its real manuscript/static-publication status (the older
 * `review_decisions`/`lesson_content_blocks` pipeline) separately from its
 * dynamic-family status (lesson context + registered family + the newer
 * `exercise_family_approvals` table) — explicitly never conflating the two,
 * per the master prompt's own "do not treat publication of static content
 * as dynamic curriculum completion."
 *
 * Deliberately NOT yet a write surface: no approve/reject button lives
 * here. Approval decisions still go through the existing scripts/direct DB
 * actions this ledger already documents — adding a safe, audited write UI
 * for that is real future work, not quietly skipped.
 */
export default async function ExerciseStudioIndexPage() {
  const manifest = getManuscriptManifest();
  const chapters = groupByChapter(manifest);

  const lessonRows = await db
    .select({ id: lessons.id, catalogueCode: lessons.catalogueCode })
    .from(lessons)
    .where(inArray(lessons.catalogueCode, manifest.map((m) => m.videoId)));

  const stageByCode = new Map<string, string>();
  await Promise.all(
    lessonRows.map(async (l) => {
      stageByCode.set(l.catalogueCode, await getLessonPipelineStage(l.id));
    }),
  );

  // Danish labels for a registered family's real review status (distinct
  // from the lesson context's own reviewStatus) — "unreviewed" shown as
  // "registreret, uvurderet" rather than reusing the "ingen familie" label,
  // since a registered-but-unapproved family is a materially different
  // state from no family existing at all.
  // Autonomous QA directive §8/§5 — the dashboard must distinguish
  // automated from human-reviewed approval at a glance, never let the two
  // read the same. "needs_changes" additionally shows it came from the
  // automated gate (vs. a human's own rejection) since that one is
  // expected to clear once the flagged findings are addressed, not a
  // standing human veto.
  const APPROVAL_LABELS_DA: Record<string, string> = {
    approved: "godkendt",
    unreviewed: "registreret, uvurderet",
    needs_changes: "afvist, skal ændres",
    stale: "godkendt indhold er ændret siden",
  };
  const familyStatusByCode = new Map<string, { label: string; approved: boolean }>();
  await Promise.all(
    manifest.map(async (m) => {
      const context = getLessonContextOrNull(m.videoId);
      if (!context) return;
      const registeredFamilyId = context.compatibleFamilyIds.find((id) => hasFamily(id));
      if (!registeredFamilyId) return;
      const family = getFamily(registeredFamilyId);
      const status = await getFamilyApprovalStatus(family.familyId, family.generatorVersion);
      let label = APPROVAL_LABELS_DA[status];
      if (status === "approved" || status === "needs_changes") {
        const record = await getLatestFamilyApprovalRecord(family.familyId, family.generatorVersion);
        const sourceLabel = record?.approvalSource === "automated" ? "automatisk QA, Anthropic API" : record?.approvalSource === "claude_code_review" ? "automatisk QA, Claude Code-gennemgang" : null;
        if (sourceLabel) label += status === "approved" ? ` (${sourceLabel})` : ` (${sourceLabel}, se Exercise Studio)`;
      }
      familyStatusByCode.set(m.videoId, { label, approved: status === "approved" });
    }),
  );

  const browserChapters: BrowserChapter[] = chapters.map((chapter) => ({
    hovedemneNr: chapter.hovedemneNr,
    hovedemne: chapter.hovedemne,
    lessons: chapter.lessons.map((lesson) => {
      const stage = stageByCode.get(lesson.videoId) ?? "unknown";
      const context = getLessonContextOrNull(lesson.videoId);
      const familyStatus = familyStatusByCode.get(lesson.videoId);
      return {
        videoId: lesson.videoId,
        underemne: lesson.underemne,
        stage,
        contextLabel: context ? context.reviewStatus : "ingen kontekst",
        familyLabel: familyStatus?.label ?? "ingen familie",
        familyApproved: familyStatus?.approved ?? false,
      };
    }),
  }));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Curriculum-oversigt</h1>
          <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
            {manifest.length} lektioner i HF Matematik C. Statisk udgivelse (ældre system) og dynamisk familie-status (nyere
            system) vises adskilt — en udgivet statisk lektion er ikke det samme som en dynamisk familie.
          </p>
        </div>
        <Link
          href="/admin/exercise-studio/visualizations"
          className="flex items-center gap-1.5 rounded-lg border border-neutral-200 px-3 py-2 text-sm font-medium text-neutral-700 hover:border-neutral-300 dark:border-neutral-800 dark:text-neutral-300 dark:hover:border-neutral-700"
        >
          <ImageIcon size={15} /> Visualization Studio
        </Link>
      </div>

      <ExerciseStudioBrowser chapters={browserChapters} />
    </div>
  );
}

