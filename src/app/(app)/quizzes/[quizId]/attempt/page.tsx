import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { quizzes, lessons } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrStartAttempt } from "@/lib/quizzes/service";
import { getOrCreateNote } from "@/lib/notes/actions";
import { QuizAttemptRunner } from "@/components/quizzes/QuizAttemptRunner";
import { NotesEditor } from "@/components/notes/NotesEditor";

export default async function QuizAttemptPage({
  params,
}: {
  params: Promise<{ quizId: string }>;
}) {
  const { quizId } = await params;
  const user = await requireUser();

  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.id, quizId))
    .limit(1);
  if (!quiz) notFound();

  const [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.topicId, quiz.topicId))
    .limit(1);

  const { attempt, currentQuestion, correctCount, bankExhausted } =
    await getOrStartAttempt(quizId, user.id);

  const note = lesson ? await getOrCreateNote(lesson.id) : null;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <h1 className="text-2xl font-semibold">{quiz.titleDa}</h1>

      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        <QuizAttemptRunner
          attemptId={attempt.id}
          lessonId={lesson?.id ?? ""}
          initialQuestion={currentQuestion}
          initialCorrectCount={correctCount}
          targetCount={attempt.targetQuestionCount}
          initialBankExhausted={bankExhausted}
          initialCompleted={attempt.status === "completed"}
        />

        {note && (
          <NotesEditor lessonId={note.lessonId} initialContent={note.content} />
        )}
      </div>
    </div>
  );
}
