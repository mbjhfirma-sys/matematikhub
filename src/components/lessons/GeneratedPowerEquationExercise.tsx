"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { MathText } from "@/components/lessons/MathText";
import { getOrCreateActiveInstance, submitGeneratedSingleAnswer, markGeneratedHintUsed } from "@/lib/exercise-generation/actions";
import type { PowerEquationParams } from "@/lib/exercise-generation/families/power-equations";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";

/**
 * The one bespoke widget power-equations.isolate-root.v1 needs: an order-3
 * equation (x³=k) has exactly one real solution, so ONE input suffices —
 * but an order-2 equation (x²=k, k>0) genuinely has TWO, and the
 * manuscript's own point is that both must be given. `params.order`
 * (visible on the client, unlike the answer key) decides which shape to
 * render; submitting a 2-element array reuses the already-generic
 * `submitGeneratedSingleAnswer` / `gradeAnswerField`'s `unordered_set`
 * case unchanged — no new answer-key kind or action code was needed for
 * this family.
 */
export function GeneratedPowerEquationExercise({
  catalogueCode,
  onGraded,
  preview,
  practiceRoundId,
}: {
  catalogueCode: string;
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
  /** Set only when rendered inside a guided practice round (PracticeSession)
   * — see its own comment for why. */
  practiceRoundId?: string;
}) {
  const [loadState, setLoadState] = useState<"loading" | "not_approved" | "ready">("loading");
  const [instance, setInstance] = useState<ClientExerciseInstance | null>(null);
  const [x1, setX1] = useState("");
  const [x2, setX2] = useState("");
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
    getOrCreateActiveInstance(catalogueCode, preview, "practise", practiceRoundId).then((result) => {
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
  }, [catalogueCode, preview?.familyId, preview?.seed, practiceRoundId]);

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

  const params = instance.params as PowerEquationParams;
  const needsTwoSolutions = params.order === 2;

  async function handleCheck() {
    if (!x1.trim() || (needsTwoSolutions && !x2.trim())) return;
    setIsChecking(true);
    try {
      const value = needsTwoSolutions ? [x1.trim(), x2.trim()] : x1.trim();
      const res = await submitGeneratedSingleAnswer(instance!.id, value, hintUsed);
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
      {preview && <ExerciseLabel label={`${instance.familyId} (dynamisk genereret)`} />}
      <ExercisePrompt>{instance.promptDa}</ExercisePrompt>
      {needsTwoSolutions && (
        <p className="text-sm text-neutral-500 dark:text-neutral-400">Der er to løsninger — angiv begge, i hvilken rækkefølge du vil.</p>
      )}

      {isComplete ? (
        <>
          <FeedbackLine isCorrect text="Rigtigt!" />
          {explanationDa && (
            <p className="flex items-start gap-1.5 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
              <CheckCircle2 size={15} className="mt-0.5 shrink-0" /> <MathText text={explanationDa} />
            </p>
          )}
        </>
      ) : (
        <>
          <div className="flex items-center gap-3">
            <input
              type="text"
              inputMode="decimal"
              value={x1}
              onChange={(e) => setX1(e.target.value)}
              placeholder={needsTwoSolutions ? "x₁" : "x"}
              aria-label={needsTwoSolutions ? "x₁" : "x"}
              className="w-28 rounded-xl border border-neutral-300 px-4 py-3 text-lg transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
            {needsTwoSolutions && (
              <input
                type="text"
                inputMode="decimal"
                value={x2}
                onChange={(e) => setX2(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") handleCheck();
                }}
                placeholder="x₂"
                aria-label="x₂"
                className="w-28 rounded-xl border border-neutral-300 px-4 py-3 text-lg transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
              />
            )}
          </div>
          {feedback && !feedback.correct && (
            <FeedbackLine isCorrect={false} text={feedback.reason ?? "Ikke helt rigtigt endnu — prøv igen."} />
          )}
          <HintBlock
            hints={instance.hintsDa}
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
