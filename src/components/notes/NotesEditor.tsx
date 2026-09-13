"use client";

import { useEffect, useRef, useState } from "react";
import { saveNote } from "@/lib/notes/actions";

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
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-medium">Mine noter</h2>
        <span className="text-xs text-neutral-400">
          {status === "saving" ? "Gemmer…" : status === "saved" ? "Gemt" : ""}
        </span>
      </div>
      <textarea
        value={content}
        onChange={(e) => handleChange(e.target.value)}
        placeholder="Skriv dine noter her…"
        rows={12}
        className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
      />
    </div>
  );
}
