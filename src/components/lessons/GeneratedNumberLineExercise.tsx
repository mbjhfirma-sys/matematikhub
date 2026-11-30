"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { NumberLineDiagram } from "@/components/lessons/NumberLineDiagram";
import { getOrCreateActiveInstance, submitGeneratedSingleAnswer, markGeneratedHintUsed } from "@/lib/exercise-generation/actions";
import type { NumberLineParams } from "@/lib/exercise-generation/families/number-line-integer";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";

/** Widget for number-line.integer-arithmetic.v1 (HF-MAT-C-01-02) — the
 * shared numeric-answer flow from GeneratedNumericExercise, plus the
 * family-specific NumberLineDiagram visualization (read directly from
 * `instance.params`, the same pattern GeneratedTriangleExercise uses for
 * its own geometry). */
export function GeneratedNumberLineExercise({
  catalogueCode,
  onGraded,
  preview,
}: {
  catalogueCode: string;
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
}) {
  const [loadState, setLoadState] = useState<"loading" | "not_approved" | "ready">("loading");
  const [instance, setInstance] = useState<ClientExerciseInstance | null>(null);
  const [answerText, setAnswerText] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);

  useEffect(() => {
    if (isComplete) onGraded?.();
  }, [isComplete, onGraded]);

  useEffect(() => {
    let cancelled = false;
    getOrCreateActiveInstance(catalogueCode, preview).then((result) => {
      if (cancelled) return;
      if (result.status === "not_approved") {
        setLoadState("not_approved");
        return;
      }
      setInstance(result.instance);
      setIsComplete(result.instance.isComplete);
      setHintUsed(result.instance.hintUsed);
      if (result.instance.explanationDa) setExplanationDa(result.instance.explanationDa);
      setLoadState("ready");
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `preview` is a fresh object literal on every parent render; its own familyId/seed fields are the real, stable dependency
  }, [catalogueCode, preview?.familyId, preview?.seed]);

  if (loadState === "loading") {
    return (
      <div className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
        <Clock size={15} className="animate-pulse" /> Henter øvelse…
      </div>
    );
  }
  if (loadState === "not_approved") {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 p-4 text-sm text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
        Denne dynamisk genererede øvelsestype afventer stadig pædagogisk godkendelse og vises derfor ikke for elever endnu.
      </div>
    );
  }
  if (!instance) return null;

  const params = instance.params as NumberLineParams;

  async function handleCheck() {
    if (!answerText.trim()) return;
    setIsChecking(true);
    try {
      const res = await submitGeneratedSingleAnswer(instance!.id, answerText.trim(), hintUsed);
      setFeedback({ correct: res.correct, reason: res.reason });
      if (res.isComplete) {
        setIsComplete(true);
        if (res.explanationDa) setExplanationDa(res.explanationDa);
      }
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label={`${instance.familyId} (dynamisk genereret)`} />
      <p className="font-medium text-neutral-900 dark:text-white">{instance.promptDa}</p>
      <div className="overflow-hidden rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
        <NumberLineDiagram params={params} />
      </div>

      {isComplete ? (
        <>
          <FeedbackLine isCorrect text="Rigtigt!" />
          {explanationDa && (
            <p className="flex items-start gap-1.5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0" /> {explanationDa}
            </p>
          )}
        </>
      ) : (
        <>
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
          {feedback && !feedback.correct && (
            <FeedbackLine isCorrect={false} text={feedback.reason ?? "Ikke helt rigtigt endnu — prøv igen."} />
          )}
          <HintBlock
            hintDa={instance.hintsDa[0]}
            onShow={() => {
              if (!hintUsed) {
                setHintUsed(true);
                markGeneratedHintUsed(instance.id).catch(() => {});
              }
            }}
          />
          <Button onClick={handleCheck} disabled={isChecking} isLoading={isChecking} className="self-start">
            Tjek svar
          </Button>
        </>
      )}
    </div>
  );
}
