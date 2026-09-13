import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { notes, lessons } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { NotesBrowser } from "@/components/notes/NotesBrowser";

export default async function NotesPage() {
  const user = await requireUser();

  const rows = await db
    .select({
      noteId: notes.id,
      content: notes.content,
      lessonId: lessons.id,
      lessonTitle: lessons.titleDa,
      category: lessons.category,
    })
    .from(notes)
    .innerJoin(lessons, eq(notes.lessonId, lessons.id))
    .where(eq(notes.userId, user.id));

  const nonEmptyNotes = rows
    .filter((r) => r.content.trim().length > 0)
    .sort((a, b) => a.lessonTitle.localeCompare(b.lessonTitle, "da"));

  return (
    <div className="mx-auto max-w-4xl">
      <h1 className="text-2xl font-semibold print:hidden">Mine noter</h1>
      <p className="mt-1 text-neutral-500 print:hidden">
        Alle dine noter samlet ét sted — gennemgå og udskriv til
        eksamensforberedelse.
      </p>

      <div className="mt-6">
        <NotesBrowser notes={nonEmptyNotes} />
      </div>
    </div>
  );
}
