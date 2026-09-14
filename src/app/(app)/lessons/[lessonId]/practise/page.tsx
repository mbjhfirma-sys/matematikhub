import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrStartPracticeSession } from "@/lib/practice/service";
import { getOrCreateNote } from "@/lib/notes/actions";
import { PracticeRunner } from "@/components/practice/PracticeRunner";
import { NotesEditor } from "@/components/notes/NotesEditor";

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
  const note = await getOrCreateNote(lesson.id);
  // Plain env check, not a round trip — the button simply doesn't render
  // when no key is configured, rather than existing and failing.
  const aiExplainAvailable = !!process.env.ANTHROPIC_API_KEY;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <h1 className="text-2xl font-semibold">Øv dig: {lesson.titleDa}</h1>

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
