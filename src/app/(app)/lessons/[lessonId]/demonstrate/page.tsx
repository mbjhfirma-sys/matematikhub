import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrStartPracticeSession } from "@/lib/practice/service";
import { PracticeRunner } from "@/components/practice/PracticeRunner";

export default async function DemonstratePage({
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

  const state = await getOrStartPracticeSession(skill.id, user.id, "demonstrate");

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Vis hvad du kan: {lesson.titleDa}</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Ingen hints her — løs opgaven på din egen måde.
        </p>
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
