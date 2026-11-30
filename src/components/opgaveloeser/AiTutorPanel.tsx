"use client";

import { useState } from "react";
import { Send, Brain } from "lucide-react";
import { sendTutorMessage } from "@/lib/practice/ai-tutor-chat";

type ChatMessage = { role: "student" | "tutor"; text: string };

const QUICK_PROMPTS = [
  "Hvordan finder jeg y₀ = f(x₀)?",
  "Hvordan differentierer jeg et andengradspolynomium?",
  "Hvordan opstilles tangentens ligning?",
];

export function AiTutorPanel({ practiceSessionQuestionId }: { practiceSessionQuestionId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "tutor",
      text: "Hej! Spørg mig om noget i denne opgave — fx hvordan du finder hældningen, eller hvordan du differentierer f(x).",
    },
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);

  async function handleSend(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isSending) return;
    setMessages((prev) => [...prev, { role: "student", text: trimmed }]);
    setInput("");
    setIsSending(true);
    try {
      const { reply } = await sendTutorMessage({ practiceSessionQuestionId, message: trimmed });
      setMessages((prev) => [...prev, { role: "tutor", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "tutor", text: err instanceof Error ? err.message : "Noget gik galt — prøv igen." },
      ]);
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] p-4 shadow-sm">
      <div className="flex items-center gap-2">
        <span className="relative flex h-2.5 w-2.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--opg-secondary)] opacity-75" />
          <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[var(--opg-secondary)]" />
        </span>
        <span className="text-sm font-bold text-[var(--opg-on-surface)]">MatematikTutor AI</span>
      </div>

      <div className="flex max-h-80 flex-col gap-2.5 overflow-y-auto pr-1">
        {messages.map((m, i) =>
          m.role === "student" ? (
            <div key={i} className="flex justify-end pl-8">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-[var(--opg-primary)] p-3 text-sm text-[var(--opg-on-primary)]">
                {m.text}
              </div>
            </div>
          ) : (
            <div key={i} className="flex items-start gap-2 pr-6">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--opg-tertiary)] text-[var(--opg-tertiary-fixed)]">
                <Brain size={15} />
              </span>
              <div className="max-w-[90%] rounded-2xl rounded-tl-sm bg-[var(--opg-surface-container)] p-3 text-sm text-[var(--opg-on-surface)]">
                {m.text}
              </div>
            </div>
          ),
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {QUICK_PROMPTS.map((p) => (
          <button
            key={p}
            type="button"
            onClick={() => handleSend(p)}
            disabled={isSending}
            className="rounded-full bg-[var(--opg-surface-container)] px-2.5 py-1 text-xs text-[var(--opg-on-surface-variant)] transition-colors hover:text-[var(--opg-primary)] disabled:opacity-50"
          >
            “{p}”
          </button>
        ))}
      </div>

      <div className="relative flex items-center">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") handleSend(input);
          }}
          placeholder="Stil din tutor et spørgsmål om opgaven…"
          className="w-full rounded-xl border border-[var(--opg-outline-variant)]/40 bg-[var(--opg-surface-warm)] py-3 pr-11 pl-4 text-sm text-[var(--opg-on-surface)] shadow-inner focus:outline-none"
        />
        <button
          type="button"
          onClick={() => handleSend(input)}
          disabled={isSending}
          className="absolute right-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--opg-primary)] text-[var(--opg-on-primary)] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          <Send size={16} />
        </button>
      </div>
    </div>
  );
}
