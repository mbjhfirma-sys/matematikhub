import { randomUUID } from "node:crypto";
import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills, users, tracks } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { isReviewer } from "@/lib/auth/reviewer";
import { getOrStartPracticeSession, skillHasActivityType, type ClientQuestion } from "@/lib/practice/service";
import { pickApprovedFamily, pickPreviewableFamily } from "@/lib/exercise-generation/instance-store";
import { DYNAMIC_LESSON_WIDGETS, isModeAwareWidget } from "@/components/lessons/dynamic-lesson-widgets";
import { getStreak } from "@/lib/streaks/recompute";
import { getTotalXp } from "@/lib/xp/get-total";
import { PracticeRunner } from "@/components/practice/PracticeRunner";
import { OpgaveloeserRunner } from "@/components/opgaveloeser/OpgaveloeserRunnerDynamic";
import { Card } from "@/components/ui/Card";
import { UdforskSessionBanner } from "@/components/udforsk/UdforskSessionBanner";

type TangentQuestion = Extract<ClientQuestion, { activityType: "tangent_line" }>;

export default async function DemonstratePage({
  params,
  searchParams,
}: {
  params: Promise<{ lessonId: string }>;
  searchParams: Promise<{ udforsk?: string }>;
}) {
  const { lessonId } = await params;
  const { udforsk } = await searchParams;
  const fromUdforsk = udforsk === "1";
  const user = await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) notFound();

  // The dynamic exercise-family registry is the real source of exercises
  // for the HF-MAT-C curriculum — the older skill/questionVersions pathway
  // below is the STX A-niveau system, kept for lessons that still use it
  // (compatibility, per the brief). Preferring an approved dynamic family
  // when one exists, rather than requiring a `skills` row first, is what
  // actually resolves "independent mastery is unreachable throughout the
  // HF curriculum": question_versions has zero rows for any HF-MAT-C
  // skill, so the legacy pathway alone would report "exhausted" forever.
  if (lesson.catalogueCode) {
    const dynamicFamily = await pickApprovedFamily(lesson.catalogueCode);
    // Critical student-facing integration audit item 5: an authorized
    // reviewer can experience an unapproved dynamic lesson's Demonstrate
    // step through this SAME normal page, via the existing stateless
    // preview mechanism (never persisted, never affects real mastery,
    // never shown to an ordinary student — isReviewer is false for them).
    const previewFamily = !dynamicFamily && isReviewer(user.email) ? await pickPreviewableFamily(lesson.catalogueCode) : null;
    const family = dynamicFamily ?? previewFamily;
    const DynamicWidget = family ? DYNAMIC_LESSON_WIDGETS[lesson.catalogueCode] : undefined;
    // isModeAwareWidget only matters for a REAL (approved) instance: a
    // non-mode-aware widget rendered here would silently record its
    // completion as "practise" evidence under a "Vis hvad du kan" heading
    // — a real independent-mastery correctness bug. Preview is stateless
    // (no evidence is ever recorded for it, mode is never even read on
    // that path), so this gate would just silently exclude an
    // implemented, working family from reviewer preview for no
    // correctness reason (student-facing integration audit item 4).
    const isPreview = !dynamicFamily;
    const modeAwarenessSatisfied = isPreview || isModeAwareWidget(lesson.catalogueCode);

    if (DynamicWidget && family && modeAwarenessSatisfied) {
      return (
        <div className="mx-auto flex max-w-3xl flex-col gap-8">
          {fromUdforsk && <UdforskSessionBanner currentLessonId={lesson.id} />}
          <div>
            <p className="text-sm text-neutral-400">
              <Link href={`/lessons/${lesson.id}`} className="hover:text-neutral-600 dark:hover:text-neutral-300">
                {lesson.titleDa}
              </Link>
              <span className="mx-1.5">›</span>
              <span className="text-neutral-600 dark:text-neutral-300">Vis hvad du kan</span>
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold text-neutral-900 dark:text-white">
              Vis hvad du kan: {lesson.titleDa}
            </h1>
            <p className="mt-1 text-neutral-500">
              En ny, selvstændig opgave — ingen hjælp vises automatisk. Du kan altid bede om et hint, men opgaven tæller så som øvet, ikke som selvstændigt vist.
            </p>
          </div>
          {isPreview && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              Forhåndsvisning — denne øvelsestype er ikke godkendt endnu og vises kun til dig som reviewer. Intet
              gemmes, og almindelige elever ser ikke dette trin.
            </p>
          )}
          <Card>
            <DynamicWidget catalogueCode={lesson.catalogueCode} mode="demonstrate" preview={isPreview ? { familyId: family.familyId, seed: randomUUID() } : undefined} />
          </Card>
        </div>
      );
    }
  }

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) notFound();

  const state = await getOrStartPracticeSession(skill.id, user.id, "demonstrate");
  const isTangentLine = await skillHasActivityType(skill.id, "tangent_line");

  if (isTangentLine) {
    const [streak, totalXp, [fullUser]] = await Promise.all([
      getStreak(user.id),
      getTotalXp(user.id),
      db.select().from(users).where(eq(users.id, user.id)).limit(1),
    ]);
    const [track] = fullUser?.trackId
      ? await db.select({ displayName: tracks.displayName }).from(tracks).where(eq(tracks.id, fullUser.trackId)).limit(1)
      : [undefined];

    return (
      <OpgaveloeserRunner
        mode="demonstrate"
        lessonId={lesson.id}
        lessonTitleDa={lesson.titleDa}
        lessonCategory={lesson.category}
        lessonCatalogueCode={lesson.catalogueCode}
        lessonVideoUrl={lesson.videoUrl}
        trackDisplayName={track?.displayName ?? null}
        initialPracticeSessionQuestionId={state.practiceSessionQuestionId}
        initialQuestion={state.currentQuestion as TangentQuestion | null}
        initialCorrectCount={state.correctCount}
        targetCount={state.session.targetCorrectCount}
        initialExhausted={state.exhausted}
        initialCompleted={state.session.status === "completed"}
        initialStreak={streak?.currentStreak ?? 0}
        initialTotalXp={totalXp}
        aiTutorAvailable={false}
      />
    );
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href={`/lessons/${lesson.id}`} className="hover:text-neutral-600 dark:hover:text-neutral-300">
            {lesson.titleDa}
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Vis hvad du kan</span>
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-neutral-900 dark:text-white">
          Vis hvad du kan: {lesson.titleDa}
        </h1>
        <p className="mt-1 text-neutral-500">Ingen hints her — løs opgaven på din egen måde.</p>
      </div>

      <PracticeRunner
        mode="demonstrate"
        lessonId={lesson.id}
        initialPracticeSessionQuestionId={state.practiceSessionQuestionId}
        initialQuestion={state.currentQuestion}
        initialCorrectCount={state.correctCount}
        targetCount={state.session.targetCorrectCount}
        initialExhausted={state.exhausted}
        initialCompleted={state.session.status === "completed"}
      />
    </div>
  );
}
