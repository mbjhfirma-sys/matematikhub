"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Printer, NotebookText, ArrowUpRight, Eraser, Undo2 } from "lucide-react";
import { saveNote } from "@/lib/notes/actions";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

type NoteRow = {
  noteId: string;
  content: string;
  lessonId: string;
  lessonTitle: string;
  category: string;
};

const UNDO_WINDOW_MS = 8000;

export function NotesBrowser({ notes: initialNotes }: { notes: NoteRow[] }) {
  const [notes, setNotes] = useState(initialNotes);
  // The single most recently cleared note — clearing another replaces it,
  // matching the one-visible-undo-at-a-time pattern most apps use rather
  // than stacking several expiring banners.
  const [pendingUndo, setPendingUndo] = useState<NoteRow | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function handleClear(note: NoteRow) {
    setNotes((prev) => prev.filter((n) => n.noteId !== note.noteId));
    setPendingUndo(note);
    void saveNote(note.lessonId, "");

    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setPendingUndo(null), UNDO_WINDOW_MS);
  }

  function handleUndo() {
    if (!pendingUndo) return;
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setNotes((prev) => [...prev, pendingUndo].sort((a, b) => a.lessonTitle.localeCompare(b.lessonTitle, "da")));
    void saveNote(pendingUndo.lessonId, pendingUndo.content);
    setPendingUndo(null);
  }

  if (notes.length === 0 && !pendingUndo) {
    return (
      <EmptyState
        icon={NotebookText}
        title="Du har endnu ikke skrevet nogen noter"
        body="Dine noter fra lektionerne dukker op her, så snart du gemmer den første."
      />
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between print:hidden">
        {pendingUndo ? (
          <div className="flex items-center gap-3 rounded-lg bg-neutral-100 px-3 py-2 text-sm text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            <span>“{pendingUndo.lessonTitle}” er ryddet.</span>
            <button
              type="button"
              onClick={handleUndo}
              className="inline-flex items-center gap-1 font-medium text-brand-600 hover:underline dark:text-brand-300"
            >
              <Undo2 size={14} /> Fortryd
            </button>
          </div>
        ) : (
          <span />
        )}
        <Button variant="secondary" onClick={() => window.print()}>
          <Printer size={15} /> Udskriv noter
        </Button>
      </div>

      <div className="flex flex-col gap-4">
        {notes.map((note) => (
          <article
            key={note.noteId}
            className="rounded-xl border border-neutral-200 p-5 print:border-black dark:border-neutral-800"
          >
            <div className="flex items-center justify-between print:hidden">
              <div>
                <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">
                  {note.category}
                </p>
                <h3 className="font-medium text-neutral-900 dark:text-white">{note.lessonTitle}</h3>
              </div>
              <div className="flex items-center gap-4">
                <Link
                  href={`/lessons/${note.lessonId}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-brand-600 hover:underline dark:text-brand-300"
                >
                  Rediger i lektionen <ArrowUpRight size={14} />
                </Link>
                <button
                  type="button"
                  aria-label={`Ryd note om ${note.lessonTitle}`}
                  onClick={() => handleClear(note)}
                  className="text-neutral-400 transition-colors hover:text-red-600 dark:hover:text-red-400"
                >
                  <Eraser size={16} />
                </button>
              </div>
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
