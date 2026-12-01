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
import { DYNAMIC_LESSON_WIDGETS } from "@/components/lessons/dynamic-lesson-widgets";
import { getOrCreateNote } from "@/lib/notes/actions";
import { getStreak } from "@/lib/streaks/recompute";
import { getTotalXp } from "@/lib/xp/get-total";
import { PracticeRunner } from "@/components/practice/PracticeRunner";
import { OpgaveloeserRunner } from "@/components/opgaveloeser/OpgaveloeserRunnerDynamic";
import { NotesEditor } from "@/components/notes/NotesEditor";
import { Card } from "@/components/ui/Card";

type TangentQuestion = Extract<ClientQuestion, { activityType: "tangent_line" }>;

export default async function PractisePage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const user = await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) notFound();

  // The dynamic exercise-family registry is the real source of practice
  // for the HF-MAT-C curriculum — critical student-facing integration
  // audit finding: this page previously went ONLY through the STX
  // skill/questionVersions pathway below, which has zero question_versions
  // rows for any HF-MAT-C skill, so "Øv dig" silently reported "exhausted"
  // for the entire dynamically-generated curriculum regardless of family
  // approval. Mirrors the exact same fix already applied to
  // /demonstrate — preferring an approved family when one exists, and
  // additionally letting an authorized reviewer preview an unapproved one
  // through this SAME normal page (stateless, never persisted, never
  // shown to an ordinary student), rather than only through the separate
  // internal Exercise Studio.
  //
  // Unlike /demonstrate, this page never needs `isModeAwareWidget`: that
  // gate exists only to protect the *independent-mastery* evidence a real
  // Demonstrate completion records (a non-mode-aware widget would
  // silently default to "practise" evidence under a "Vis hvad du kan"
  // heading, which is wrong). Here the mode is ALWAYS "practise" — a
  // widget that doesn't know about the `mode` prop at all still behaves
  // correctly, since that's exactly what it already defaults to. Gating
  // this page on mode-awareness would just silently exclude implemented,
  // working families for no correctness reason (student-facing
  // integration audit item 4: "do not silently exclude implemented
  // families from the normal student experience").
  if (lesson.catalogueCode) {
    const approvedFamily = await pickApprovedFamily(lesson.catalogueCode);
    const previewFamily = !approvedFamily && isReviewer(user.email) ? await pickPreviewableFamily(lesson.catalogueCode) : null;
    const family = approvedFamily ?? previewFamily;
    const Widget = family ? DYNAMIC_LESSON_WIDGETS[lesson.catalogueCode] : undefined;

    if (Widget && family) {
      const isPreview = !approvedFamily;
      const note = await getOrCreateNote(lesson.id);
      return (
        <div className="mx-auto flex max-w-5xl flex-col gap-8">
          <div>
            <p className="text-sm text-neutral-400">
              <Link href={`/lessons/${lesson.id}`} className="hover:text-neutral-600 dark:hover:text-neutral-300">
                {lesson.titleDa}
              </Link>
              <span className="mx-1.5">›</span>
              <span className="text-neutral-600 dark:text-neutral-300">Øv dig</span>
            </p>
            <h1 className="mt-3 font-display text-2xl font-bold text-neutral-900 dark:text-white">
              Øv dig: {lesson.titleDa}
            </h1>
          </div>

          {isPreview && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              Forhåndsvisning — denne øvelsestype er ikke godkendt endnu og vises kun til dig som reviewer. Intet
              gemmes, og almindelige elever ser ikke dette trin.
            </p>
          )}

          <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
            <Card>
              <Widget catalogueCode={lesson.catalogueCode} preview={isPreview ? { familyId: family.familyId, seed: randomUUID() } : undefined} />
            </Card>
            <NotesEditor lessonId={lesson.id} initialContent={note.content} />
          </div>
        </div>
      );
    }
  }

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) notFound();

  const state = await getOrStartPracticeSession(skill.id, user.id, "practise");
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
        mode="practise"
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
        aiTutorAvailable={!!process.env.ANTHROPIC_API_KEY}
      />
    );
  }

  const note = await getOrCreateNote(lesson.id);
  // Plain env check, not a round trip — the button simply doesn't render
  // when no key is configured, rather than existing and failing.
  const aiExplainAvailable = !!process.env.ANTHROPIC_API_KEY;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href={`/lessons/${lesson.id}`} className="hover:text-neutral-600 dark:hover:text-neutral-300">
            {lesson.titleDa}
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Øv dig</span>
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-neutral-900 dark:text-white">
          Øv dig: {lesson.titleDa}
        </h1>
      </div>

      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        <PracticeRunner
          mode="practise"
          lessonId={lesson.id}
          initialPracticeSessionQuestionId={state.practiceSessionQuestionId}
          initialQuestion={state.currentQuestion}
          initialCorrectCount={state.correctCount}
          targetCount={state.session.targetCorrectCount}
          initialExhausted={state.exhausted}
          initialCompleted={state.session.status === "completed"}
          aiExplainAvailable={aiExplainAvailable}
        />

        <NotesEditor lessonId={lesson.id} initialContent={note.content} />
      </div>
    </div>
  );
}
