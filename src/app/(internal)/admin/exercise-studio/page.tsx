import Link from "next/link";
import { inArray } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema";
import { getLessonPipelineStage } from "@/lib/curriculum-pipeline/status";
import { getLessonContextOrNull } from "@/lib/exercise-generation/lesson-contexts";
import { hasFamily, getFamily } from "@/lib/exercise-generation/registry";
import { registerAllFamilies } from "@/lib/exercise-generation/families/index";
import { getFamilyApprovalStatus } from "@/lib/exercise-generation/family-approval";
import { getManuscriptManifest, groupByChapter } from "@/lib/exercise-studio/manifest";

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
  const APPROVAL_LABELS_DA: Record<string, string> = {
    approved: "godkendt",
    unreviewed: "registreret, uvurderet",
    needs_changes: "afvist, skal ændres",
  };
  const familyStatusByCode = new Map<string, string>();
  await Promise.all(
    manifest.map(async (m) => {
      const context = getLessonContextOrNull(m.videoId);
      if (!context) return;
      const registeredFamilyId = context.compatibleFamilyIds.find((id) => hasFamily(id));
      if (!registeredFamilyId) return;
      const family = getFamily(registeredFamilyId);
      const status = await getFamilyApprovalStatus(family.familyId, family.generatorVersion);
      familyStatusByCode.set(m.videoId, APPROVAL_LABELS_DA[status]);
    }),
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Curriculum-oversigt</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          {manifest.length} lektioner i HF Matematik C. Statisk udgivelse (ældre system) og dynamisk familie-status (nyere
          system) vises adskilt — en udgivet statisk lektion er ikke det samme som en dynamisk familie.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {chapters.map((chapter) => {
          const publishedCount = chapter.lessons.filter((l) => stageByCode.get(l.videoId) === "published").length;
          const contextCount = chapter.lessons.filter((l) => getLessonContextOrNull(l.videoId)).length;
          const familyCount = chapter.lessons.filter((l) => familyStatusByCode.get(l.videoId)).length;

          return (
            <details key={chapter.hovedemneNr} className="rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900" open={contextCount > 0}>
              <summary className="flex cursor-pointer items-center justify-between gap-4 px-4 py-3 text-sm font-medium text-neutral-900 dark:text-white">
                <span>
                  {String(chapter.hovedemneNr).padStart(2, "0")} — {chapter.hovedemne}
                </span>
                <span className="flex gap-3 text-xs font-normal text-neutral-400">
                  <span>{publishedCount}/{chapter.lessons.length} statisk udgivet</span>
                  <span>{contextCount}/{chapter.lessons.length} lesson-context</span>
                  <span>{familyCount}/{chapter.lessons.length} dynamisk familie</span>
                </span>
              </summary>
              <ul className="divide-y divide-neutral-100 dark:divide-neutral-800">
                {chapter.lessons.map((lesson) => {
                  const stage = stageByCode.get(lesson.videoId) ?? "unknown";
                  const context = getLessonContextOrNull(lesson.videoId);
                  return (
                    <li key={lesson.videoId}>
                      <Link
                        href={`/admin/exercise-studio/${lesson.videoId}`}
                        className="flex items-center justify-between gap-4 px-4 py-2.5 text-sm hover:bg-neutral-50 dark:hover:bg-neutral-800/50"
                      >
                        <span className="flex items-center gap-3">
                          <span className="font-mono text-xs text-neutral-400">{lesson.videoId}</span>
                          <span className="text-neutral-800 dark:text-neutral-200">{lesson.underemne}</span>
                        </span>
                        <span className="flex gap-2 text-xs">
                          <StatusPill ok={stage === "published"} label={stage === "published" ? "udgivet" : stage} />
                          <StatusPill ok={!!context} label={context ? context.reviewStatus : "ingen kontekst"} />
                          <StatusPill ok={familyStatusByCode.get(lesson.videoId) === "godkendt"} label={familyStatusByCode.get(lesson.videoId) ?? "ingen familie"} />
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}

function StatusPill({ ok, label }: { ok: boolean; label: string }) {
  return (
    <span
      className={`rounded-full px-2 py-0.5 ${
        ok
          ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300"
          : "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
      }`}
    >
      {label}
    </span>
  );
}

