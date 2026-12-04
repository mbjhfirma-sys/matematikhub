"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useEffect, useRef, useState } from "react";
import { Clock, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { MathText } from "@/components/lessons/MathText";
import { getOrCreateActiveInstance, submitGeneratedSingleAnswer, markGeneratedHintUsed } from "@/lib/exercise-generation/actions";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";

if (typeof window !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- required by TS's JSX intrinsic-element augmentation
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

/**
 * The shared widget for the four `ExpressionField`-graded HF-MAT-C-04
 * (algebra) families — combine-like-terms, distribute, negative-sign and
 * binomial-product — a single MathLive `math-field` (master prompt's own
 * "use MathLive for professional mathematical notation"), reusing the
 * exact same element and LaTeX-reading convention the OLDER static
 * `StructuredTaskExercise.tsx` already established for `expression`-kind
 * fields, and the already-generic `submitGeneratedSingleAnswer` action
 * (its `gradeAnswerField` fallback branch already handles `expression`
 * — no action code changes were needed for this family group).
 */
export function GeneratedExpressionExercise({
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
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const fieldRef = useRef<MathfieldElement>(null);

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

  async function handleCheck() {
    const latex = fieldRef.current?.getValue("latex")?.trim() ?? "";
    if (!latex) return;
    setIsChecking(true);
    try {
      const res = await submitGeneratedSingleAnswer(instance!.id, latex, hintUsed);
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
          <math-field
            ref={fieldRef}
            suppressHydrationWarning
            className="w-full max-w-sm rounded-xl border border-neutral-300 px-4 py-3 text-xl transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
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
