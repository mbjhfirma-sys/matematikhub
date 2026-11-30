import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills, users, tracks } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrStartPracticeSession, skillHasActivityType, type ClientQuestion } from "@/lib/practice/service";
import { getOrCreateNote } from "@/lib/notes/actions";
import { getStreak } from "@/lib/streaks/recompute";
import { getTotalXp } from "@/lib/xp/get-total";
import { PracticeRunner } from "@/components/practice/PracticeRunner";
import { OpgaveloeserRunner } from "@/components/opgaveloeser/OpgaveloeserRunnerDynamic";
import { NotesEditor } from "@/components/notes/NotesEditor";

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
