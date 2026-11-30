import Link from "next/link";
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
      <div>
        <p className="text-sm text-neutral-400">
          <Link href={`/lessons/${lesson.id}`} className="hover:text-neutral-600 dark:hover:text-neutral-300">
            {lesson.titleDa}
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Besvar opgaven</span>
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-neutral-900 dark:text-white">
          {lesson.titleDa}
        </h1>
      </div>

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
