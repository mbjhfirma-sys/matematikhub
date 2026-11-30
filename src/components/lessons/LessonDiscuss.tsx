"use client";

import { useState } from "react";
import { Send, Sparkles, Loader2 } from "lucide-react";
import { sendLessonQuestion } from "@/lib/lessons/discuss-actions";

export type DiscussMessage = { id: string; studentMessage: string; responseText: string; createdAt: Date };
type ChatTurn = { role: "student" | "tutor"; text: string };

function toTurns(history: DiscussMessage[]): ChatTurn[] {
  return history.flatMap((m) => [
    { role: "student" as const, text: m.studentMessage },
    { role: "tutor" as const, text: m.responseText },
  ]);
}

export function LessonDiscuss({ lessonId, lessonTitle, initialHistory }: {
  lessonId: string;
  lessonTitle: string;
  initialHistory: DiscussMessage[];
}) {
  const [turns, setTurns] = useState<ChatTurn[]>(toTurns(initialHistory));
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSend() {
    const trimmed = input.trim();
    if (!trimmed || isSending) return;
    setError(null);
    setTurns((prev) => [...prev, { role: "student", text: trimmed }]);
    setInput("");
    setIsSending(true);
    try {
      const { reply } = await sendLessonQuestion(lessonId, trimmed);
      setTurns((prev) => [...prev, { role: "tutor", text: reply }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Noget gik galt — prøv igen.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-neutral-400">
        Spørgsmål om <span className="font-medium text-neutral-600 dark:text-neutral-300">{lessonTitle}</span>
      </p>

      {turns.length === 0 ? (
        <p className="text-sm text-neutral-500">
          Stil et spørgsmål om dette afsnit, så forklarer en AI-tutor begrebet eller metoden — den opgiver aldrig
          facit til quizspørgsmålene.
        </p>
      ) : (
        <div className="flex max-h-72 flex-col gap-2.5 overflow-y-auto pr-1">
          {turns.map((t, i) =>
            t.role === "student" ? (
              <div key={i} className="flex justify-end pl-8">
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-brand-600 p-3 text-sm text-white">
                  {t.text}
                </div>
              </div>
            ) : (
              <div key={i} className="flex items-start gap-2 pr-6">
                <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                  <Sparkles size={14} />
                </span>
                <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-neutral-100 p-3 text-sm text-neutral-800 dark:bg-neutral-800 dark:text-neutral-100">
                  {t.text}
                </div>
              </div>
            ),
          )}
        </div>
      )}

      {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}

      <div className="relative flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend();
          }}
          placeholder="Skriv dit spørgsmål…"
          disabled={isSending}
          className="w-full rounded-lg border border-neutral-300 py-2.5 pr-11 pl-3 text-sm transition-colors focus:border-brand-400 focus:outline-none disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-950"
        />
        <button
          type="button"
          onClick={handleSend}
          disabled={isSending || !input.trim()}
          aria-label="Send spørgsmål"
          className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-md bg-brand-600 text-white transition-opacity hover:bg-brand-700 disabled:opacity-40"
        >
          {isSending ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
        </button>
      </div>
    </div>
  );
}
