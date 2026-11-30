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
      <p className="text-sm text-neutral-400 print:hidden">
        Dit læringsrum <span className="mx-1.5">›</span>{" "}
        <span className="text-neutral-600 dark:text-neutral-300">Noter</span>
      </p>
      <h1 className="mt-4 font-display text-2xl font-bold text-neutral-900 print:hidden dark:text-white">
        Mine noter
      </h1>
      <p className="mt-1 text-neutral-500 print:hidden">
        Alle dine noter samlet ét sted — gennemgå og udskriv til eksamensforberedelse.
      </p>

      <div className="mt-6">
        <NotesBrowser notes={nonEmptyNotes} />
      </div>
    </div>
  );
}
