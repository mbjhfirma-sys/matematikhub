import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrCreateResponse } from "@/lib/written-practice/actions";
import { toClientWrittenPracticeConfig } from "@/lib/written-practice/config";
import { WrittenPracticeForm } from "@/components/written-practice/WrittenPracticeForm";
import { getOrCreateNote } from "@/lib/notes/actions";
import { NotesEditor } from "@/components/notes/NotesEditor";

export default async function RespondPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson || !lesson.writtenPracticeConfig) notFound();

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) notFound();

  const response = await getOrCreateResponse(skill.id);
  const note = await getOrCreateNote(lesson.id);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <h1 className="text-2xl font-semibold">{lesson.titleDa}</h1>

      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        <WrittenPracticeForm
          skillId={skill.id}
          config={toClientWrittenPracticeConfig(lesson.writtenPracticeConfig)}
          initialContent={response.content}
          initialSelfChecked={response.selfCheckedItems}
        />

        <NotesEditor lessonId={lesson.id} initialContent={note.content} />
      </div>
    </div>
  );
}
