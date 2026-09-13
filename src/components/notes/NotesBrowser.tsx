"use client";

import Link from "next/link";

type NoteRow = {
  noteId: string;
  content: string;
  lessonId: string;
  lessonTitle: string;
  category: string;
};

export function NotesBrowser({ notes }: { notes: NoteRow[] }) {
  if (notes.length === 0) {
    return (
      <p className="text-neutral-500">
        Du har endnu ikke skrevet nogen noter. Dine noter fra lektionerne
        dukker op her, så snart du gemmer den første.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end print:hidden">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-md bg-neutral-900 px-4 py-1.5 text-sm font-medium text-white dark:bg-white dark:text-neutral-900"
        >
          Udskriv noter
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {notes.map((note) => (
          <article
            key={note.noteId}
            className="rounded-lg border border-neutral-200 p-4 print:border-black dark:border-neutral-800"
          >
            <div className="flex items-center justify-between print:hidden">
              <div>
                <h3 className="font-medium">{note.lessonTitle}</h3>
                <p className="text-xs uppercase text-neutral-400">{note.category}</p>
              </div>
              <Link href={`/lessons/${note.lessonId}`} className="text-sm underline">
                Rediger i lektionen
              </Link>
            </div>
            <h3 className="hidden font-medium print:block">{note.lessonTitle}</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm text-neutral-700 print:text-black dark:text-neutral-300">
              {note.content}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
