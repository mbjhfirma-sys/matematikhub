"use client";

import { useEffect, useRef, useState } from "react";
import { NotebookText, Check, Loader2 } from "lucide-react";
import { saveNote } from "@/lib/notes/actions";
import { Card } from "@/components/ui/Card";

const AUTOSAVE_DELAY_MS = 1200;

export function NotesEditor({
  lessonId,
  initialContent,
}: {
  lessonId: string;
  initialContent: string;
}) {
  const [content, setContent] = useState(initialContent);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  function handleChange(value: string) {
    setContent(value);
    setStatus("idle");
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setStatus("saving");
      saveNote(lessonId, value)
        .then(() => setStatus("saved"))
        .catch(() => setStatus("idle"));
    }, AUTOSAVE_DELAY_MS);
  }

  return (
    <Card className="flex h-fit flex-col gap-3">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-medium text-neutral-900 dark:text-white">
          <NotebookText size={15} className="text-brand-500" /> Mine noter
        </h2>
        <span className="flex items-center gap-1.5 text-xs text-neutral-400">
          {status === "saving" && (
            <>
              <Loader2 size={13} className="animate-spin" /> Gemmer…
            </>
          )}
          {status === "saved" && (
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <Check size={13} /> Gemt
            </span>
          )}
        </span>
      </div>
      <textarea
        value={content}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Skriv dine noter her…"
        rows={12}
        className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-950"
      />
    </Card>
  );
}
