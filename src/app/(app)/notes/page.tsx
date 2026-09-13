import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { notes, lessons, topics, subjects, gradeLevels } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { NotesBrowser } from "@/components/notes/NotesBrowser";

export default async function NotesPage() {
  const user = await requireUser();

  const rows = await db
    .select({
      noteId: notes.id,
      content: notes.content,
      updatedAt: notes.updatedAt,
      lessonId: lessons.id,
      lessonTitle: lessons.titleDa,
      lessonSortOrder: lessons.sortOrder,
      topicId: topics.id,
      topicTitle: topics.titleDa,
      topicSortOrder: topics.sortOrder,
      subjectTitle: subjects.displayNameDa,
      gradeLevelTitle: gradeLevels.displayNameDa,
      gradeSortOrder: gradeLevels.sortOrder,
    })
    .from(notes)
    .innerJoin(lessons, eq(notes.lessonId, lessons.id))
    .innerJoin(topics, eq(lessons.topicId, topics.id))
    .innerJoin(subjects, eq(topics.subjectId, subjects.id))
    .innerJoin(gradeLevels, eq(topics.gradeLevelId, gradeLevels.id))
    .where(eq(notes.userId, user.id));

  const nonEmptyNotes = rows
    .filter((r) => r.content.trim().length > 0)
    .sort((a, b) =>
      a.gradeSortOrder - b.gradeSortOrder ||
      a.topicSortOrder - b.topicSortOrder ||
      a.lessonSortOrder - b.lessonSortOrder,
    );

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold print:hidden">Mine noter</h1>
      <p className="mt-1 text-neutral-500 print:hidden">
        Alle dine noter samlet ét sted — filtrér, gennemgå og udskriv til
        eksamensforberedelse.
      </p>

      <div className="mt-6">
        <NotesBrowser notes={nonEmptyNotes} />
      </div>
    </div>
  );
}
