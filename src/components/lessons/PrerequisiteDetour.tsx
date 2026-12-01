"use client";

import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle2, Clock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { getOrCreateActiveInstance, submitGeneratedSingleAnswer } from "@/lib/exercise-generation/actions";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";

/**
 * Directive F item 2 — the actual "practice the prerequisite" detour.
 * Deliberately a small, SELF-CONTAINED widget rather than reusing
 * `GeneratedNumericExercise` recursively: every current prerequisite
 * target (`misconception.ts`'s own `PREREQUISITE_RULES`) is a plain
 * single-numeric-answer family, so a bespoke, minimal flow here avoids
 * widening the shared `onGraded`-less widget contract just for this one
 * feature. Never shows its OWN remediation panel if the student struggles
 * with the prerequisite too — one level of redirection is the deliberate
 * limit ("prevent repetitive remediation loops").
 *
 * "Independent success" (passed back via `onReturnToOriginal`) means the
 * student solved THIS prerequisite without a single wrong attempt — a
 * deliberately strict bar, matching "do not treat assisted success as
 * independent mastery." The original lesson's own exercise_instances row
 * is never read or written here — it belongs to a different lessonId
 * entirely, so it is preserved by construction, not by any special care.
 */
export function PrerequisiteDetour({
  catalogueCode,
  reasonDa,
  onReturnToOriginal,
}: {
  catalogueCode: string;
  reasonDa: string;
  onReturnToOriginal: (result: { succeededIndependently: boolean }) => void;
}) {
  const [loadState, setLoadState] = useState<"loading" | "not_approved" | "ready">("loading");
  const [instance, setInstance] = useState<ClientExerciseInstance | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [hadWrongAttempt, setHadWrongAttempt] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getOrCreateActiveInstance(catalogueCode).then((result) => {
      if (cancelled) return;
      if (result.status === "not_approved") {
        setLoadState("not_approved");
        return;
      }
      setInstance(result.instance);
      setLoadState("ready");
    });
    return () => {
      cancelled = true;
    };
  }, [catalogueCode]);

  async function handleCheck() {
    if (!instance || !answerText.trim()) return;
    setIsChecking(true);
    try {
      const res = await submitGeneratedSingleAnswer(instance.id, answerText.trim(), false);
      setFeedback({ correct: res.correct, reason: res.reason });
      if (!res.correct) {
        setHadWrongAttempt(true);
        return;
      }
      // Give the "Rigtigt!" confirmation a moment on screen before
      // switching back — calling onReturnToOriginal synchronously here
      // would unmount this component before React ever paints it.
      const succeededIndependently = !hadWrongAttempt;
      setTimeout(() => onReturnToOriginal({ succeededIndependently }), 1200);
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-blue-200 bg-blue-50/40 p-4 dark:border-blue-900 dark:bg-blue-950/20">
      <p className="text-sm text-blue-800 dark:text-blue-300">{reasonDa} Lad os øve den del for sig selv først.</p>

      {loadState === "loading" && (
        <div className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
          <Clock size={15} className="animate-pulse" /> Henter en opgave…
        </div>
      )}
      {loadState === "not_approved" && (
        <p className="text-sm text-neutral-600 dark:text-neutral-400">Denne forudsætningsøvelse er ikke tilgængelig lige nu.</p>
      )}
      {loadState === "ready" && instance && (
        <>
          <p className="font-medium text-neutral-900 dark:text-white">{instance.promptDa}</p>
          <input
            type="text"
            inputMode="decimal"
            value={answerText}
            onChange={(e) => setAnswerText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleCheck();
            }}
            placeholder="Dit svar"
            className="w-full max-w-xs rounded-xl border border-neutral-300 px-4 py-3 text-lg transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
          {feedback && !feedback.correct && <FeedbackLine isCorrect={false} text={feedback.reason ?? "Ikke helt rigtigt endnu — prøv igen."} />}
          {feedback?.correct && (
            <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={15} /> Rigtigt! Tilbage til den oprindelige opgave…
            </p>
          )}
          <HintBlock hints={instance.hintsDa} />
          <Button onClick={handleCheck} disabled={isChecking} isLoading={isChecking} className="self-start">
            Tjek svar
          </Button>
        </>
      )}

      <Button variant="ghost" type="button" onClick={() => onReturnToOriginal({ succeededIndependently: false })} className="w-fit">
        <ArrowLeft size={14} /> Spring over, tilbage til den oprindelige opgave
      </Button>
    </div>
  );
}
