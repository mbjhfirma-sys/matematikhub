import Link from "next/link";
import { getLessonContextOrNull } from "@/lib/exercise-generation/lesson-contexts";
import { hasFamily, getFamily } from "@/lib/exercise-generation/registry";
import { registerAllFamilies } from "@/lib/exercise-generation/families/index";
import { getFamilyApprovalStatus } from "@/lib/exercise-generation/family-approval";
import { getManuscriptManifest } from "@/lib/exercise-studio/manifest";
import { listTeachingActivities } from "@/lib/teaching/registry";
import { registerAllTeachingActivities } from "@/lib/teaching/activities/index";
import { MISCONCEPTION_ILLUSTRATION_FAMILY_IDS } from "@/lib/exercise-generation/misconception-illustration-keys";
import {
  VisualizationStudioBrowser,
  type TeachingActivityCard,
  type MisconceptionIllustrationCard,
  type CoverageGap,
} from "@/components/exercise-studio/VisualizationStudioBrowser";

registerAllFamilies();
registerAllTeachingActivities();

/**
 * Visualization Studio ("VISUALIZATION STUDIO AND STUDENT LEARNING
 * EXPANSION" directive, sections 1–2) — a protected gallery over
 * everything this app already has for teaching visually, built entirely
 * from existing registries (`src/lib/teaching/`, `src/lib/exercise-
 * generation/`, `REMEDIATION_ILLUSTRATIONS`) and existing production
 * components. Explicitly NOT a competing mathematical engine: every
 * number a card shows is read from a registry that already exists for a
 * different real purpose (the lesson pages, the Exercise Studio review
 * workbench), never recomputed or duplicated here.
 */
export default async function VisualizationStudioPage() {
  const manifest = getManuscriptManifest();
  const titleByCode = new Map(manifest.map((m) => [m.videoId, m.underemne]));

  const activities = listTeachingActivities();
  const teachingCards: TeachingActivityCard[] = activities.map((activity) => ({
    activityId: activity.activityId,
    version: activity.version,
    learningObjectiveDa: activity.learningObjectiveDa,
    animationBehaviorDa: activity.animationBehaviorDa,
    accessibilityNotesDa: activity.accessibilityNotesDa,
    allowedInteractionsDa: [...activity.allowedInteractionsDa],
    lessons: activity.compatibleLessonCodes.map((code) => ({ code, title: titleByCode.get(code) ?? code })),
    hasWidget: activity.compatibleLessonCodes.length > 0,
  }));

  // familyId -> one real catalogueCode whose lesson context names it as
  // compatible, so the misconception-preview section can generate a real,
  // reproducible instance for it (mirrors the main Exercise Studio index
  // page's own family<->lesson lookup).
  const catalogueCodeByFamilyId = new Map<string, string>();
  for (const entry of manifest) {
    const context = getLessonContextOrNull(entry.videoId);
    if (!context) continue;
    for (const familyId of context.compatibleFamilyIds) {
      if (!catalogueCodeByFamilyId.has(familyId)) catalogueCodeByFamilyId.set(familyId, entry.videoId);
    }
  }

  const misconceptionCards: MisconceptionIllustrationCard[] = await Promise.all(
    MISCONCEPTION_ILLUSTRATION_FAMILY_IDS.map(async (familyId) => {
      const family = hasFamily(familyId) ? getFamily(familyId) : null;
      const catalogueCode = catalogueCodeByFamilyId.get(familyId) ?? null;
      const approvalStatus = family ? await getFamilyApprovalStatus(family.familyId, family.generatorVersion) : null;
      return {
        familyId,
        generatorVersion: family?.generatorVersion ?? "ukendt",
        catalogueCode,
        lessonTitle: catalogueCode ? titleByCode.get(catalogueCode) ?? catalogueCode : null,
        approvalStatus,
      };
    }),
  );

  // Coverage gap: a lesson with an APPROVED, registered family — real,
  // student-facing content today — that has neither a teaching activity
  // nor a misconception illustration. Deliberately scoped to approved
  // families only: an unreviewed/rejected family isn't live content yet,
  // so it isn't a visualization gap in the sense this section means.
  const teachingActivityLessonCodes = new Set(activities.flatMap((a) => a.compatibleLessonCodes));
  const coverageGaps: CoverageGap[] = [];
  for (const entry of manifest) {
    const context = getLessonContextOrNull(entry.videoId);
    if (!context) continue;
    const registeredFamilyId = context.compatibleFamilyIds.find((id) => hasFamily(id));
    if (!registeredFamilyId) continue;
    const family = getFamily(registeredFamilyId);
    const approvalStatus = await getFamilyApprovalStatus(family.familyId, family.generatorVersion);
    if (approvalStatus !== "approved") continue;
    const hasTeachingActivity = teachingActivityLessonCodes.has(entry.videoId);
    const hasIllustration = (MISCONCEPTION_ILLUSTRATION_FAMILY_IDS as readonly string[]).includes(registeredFamilyId);
    if (!hasTeachingActivity && !hasIllustration) {
      coverageGaps.push({ code: entry.videoId, title: entry.underemne, familyId: registeredFamilyId });
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/exercise-studio" className="text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300">
        ← Tilbage til oversigten
      </Link>

      <div>
        <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Visualization Studio</h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          Browsbar oversigt over alle registrerede interaktive undervisningsaktiviteter og misconception-illustrationer — hver
          rendret gennem den rigtige produktionskomponent, ikke et skærmbillede eller en kopi. Forhåndsvisninger her ændrer
          aldrig elevens fremgang, XP eller mastery.
        </p>
      </div>

      <VisualizationStudioBrowser teachingActivities={teachingCards} misconceptionIllustrations={misconceptionCards} coverageGaps={coverageGaps} />
    </div>
  );
}
