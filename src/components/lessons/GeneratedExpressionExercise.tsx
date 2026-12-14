"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useEffect, useRef, useState } from "react";
import { Clock, CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { MathText } from "@/components/lessons/MathText";
import { RemediationPanel } from "@/components/lessons/RemediationPanel";
import { PrerequisiteDetour } from "@/components/lessons/PrerequisiteDetour";
import {
  getOrCreateActiveInstance,
  submitGeneratedSingleAnswer,
  markGeneratedHintUsed,
  type RemediationPayload,
} from "@/lib/exercise-generation/actions";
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
 * The shared widget for every `ExpressionField`-graded dynamic family — a
 * single MathLive `math-field` (master prompt's own "use MathLive for
 * professional mathematical notation"), reusing the exact same element and
 * LaTeX-reading convention the older static `StructuredTaskExercise.tsx`
 * already established for `expression`-kind fields.
 *
 * "CONTINUED IMPLEMENTATION" directive: brought up to parity with
 * `GeneratedNumericExercise.tsx` — remediation/misconception feedback,
 * the prerequisite detour, the "fresh follow-up" flow after remediation,
 * and `mode` (practise/demonstrate) awareness were all missing here, which
 * meant any `buildMisconceptionFeedbackDa` hook on an ExpressionField
 * family (e.g. `linear-function.equation-from-slope-point.v1`) was defined
 * and unit-tested but could never actually reach a real student through
 * this widget. Ported rather than re-designed — same contract, same
 * `submitGeneratedSingleAnswer` action, only the input element differs
 * (an imperative `math-field` ref instead of a controlled text `<input>`).
 */
export function GeneratedExpressionExercise({
  catalogueCode,
  onGraded,
  preview,
  mode,
  practiceRoundId,
}: {
  catalogueCode: string;
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
  /** "demonstrate" fetches/creates a separate, independently-tracked
   * instance from the student's practise one. Defaults to "practise". */
  mode?: "practise" | "demonstrate";
  /** Set only when rendered inside a guided practice round (PracticeSession)
   * — see its own comment for why. */
  practiceRoundId?: string;
}) {
  const [loadState, setLoadState] = useState<"loading" | "not_approved" | "ready">("loading");
  const [instance, setInstance] = useState<ClientExerciseInstance | null>(null);
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remediation, setRemediation] = useState<RemediationPayload | null>(null);
  const [remediationOccurred, setRemediationOccurred] = useState(false);
  const [isLoadingFollowUp, setIsLoadingFollowUp] = useState(false);
  const [isDetouring, setIsDetouring] = useState(false);
  const [returnedFromDetour, setReturnedFromDetour] = useState<"independent" | "assisted" | null>(null);
  const [lastSubmittedValue, setLastSubmittedValue] = useState("");
  // Preview instances are stateless (no exercise_instances row) — the
  // client-side equivalent of the server's own persisted wrongAttempts
  // count, same as GeneratedNumericExercise's own field.
  const [previewWrongAttempts, setPreviewWrongAttempts] = useState(0);
  const fieldRef = useRef<MathfieldElement>(null);

  useEffect(() => {
    if (isComplete) onGraded?.();
  }, [isComplete, onGraded]);

  function applyActiveInstanceResult(result: Awaited<ReturnType<typeof getOrCreateActiveInstance>>) {
    if (result.status === "not_approved") {
      setLoadState("not_approved");
      return;
    }
    setInstance(result.instance);
    setIsComplete(result.instance.isComplete);
    setHintUsed(result.instance.hintUsed);
    setExplanationDa(result.instance.explanationDa ?? null);
    setLoadState("ready");
  }

  useEffect(() => {
    let cancelled = false;
    getOrCreateActiveInstance(catalogueCode, preview, mode, practiceRoundId).then((result) => {
      if (!cancelled) applyActiveInstanceResult(result);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `preview` is a fresh object literal on every parent render; its own familyId/seed fields are the real, stable dependency
  }, [catalogueCode, preview?.familyId, preview?.seed, mode, practiceRoundId]);

  async function handleFreshFollowUp() {
    setIsLoadingFollowUp(true);
    try {
      fieldRef.current?.setValue("");
      setLastSubmittedValue("");
      setFeedback(null);
      setRemediation(null);
      setRemediationOccurred(false);
      setIsComplete(false);
      setExplanationDa(null);
      setHintUsed(false);
      setPreviewWrongAttempts(0);
      applyActiveInstanceResult(await getOrCreateActiveInstance(catalogueCode, preview, mode, practiceRoundId));
    } finally {
      setIsLoadingFollowUp(false);
    }
  }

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

  function handleReturnFromDetour(result: { succeededIndependently: boolean }) {
    setIsDetouring(false);
    setReturnedFromDetour(result.succeededIndependently ? "independent" : "assisted");
    setFeedback(null);
    setRemediation(null);
  }

  async function handleCheck() {
    const latex = fieldRef.current?.getValue("latex")?.trim() ?? "";
    if (!latex) return;
    setLastSubmittedValue(latex);
    setIsChecking(true);
    try {
      const res = await submitGeneratedSingleAnswer(instance!.id, latex, hintUsed, previewWrongAttempts);
      setFeedback({ correct: res.correct, reason: res.reason });
      setRemediation(res.remediation ?? null);
      if (res.remediation) setRemediationOccurred(true);
      if (!res.correct) setPreviewWrongAttempts((n) => n + 1);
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
          {remediationOccurred && (
            <Button variant="secondary" type="button" onClick={handleFreshFollowUp} disabled={isLoadingFollowUp} isLoading={isLoadingFollowUp} className="w-fit">
              <RefreshCw size={14} /> Prøv en ny, lignende opgave
            </Button>
          )}
        </>
      ) : isDetouring && remediation?.prerequisiteOffer ? (
        <PrerequisiteDetour
          catalogueCode={remediation.prerequisiteOffer.catalogueCode}
          reasonDa={remediation.prerequisiteOffer.reasonDa}
          onReturnToOriginal={handleReturnFromDetour}
        />
      ) : (
        <>
          {returnedFromDetour && (
            <p className="text-sm text-blue-700 dark:text-blue-400">
              {returnedFromDetour === "independent"
                ? "Godt klaret på forudsætningen! Prøv den oprindelige opgave igen."
                : "Tilbage til den oprindelige opgave — prøv igen."}
            </p>
          )}
          <math-field
            ref={fieldRef}
            suppressHydrationWarning
            className="w-full max-w-sm rounded-xl border border-neutral-300 px-4 py-3 text-xl transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
          {feedback && !feedback.correct && (
            <FeedbackLine isCorrect={false} text={feedback.reason ?? "Ikke helt rigtigt endnu — prøv igen."} />
          )}
          {remediation && (
            <RemediationPanel
              instanceId={instance.id}
              remediation={remediation}
              params={instance.params}
              studentValue={lastSubmittedValue}
              onRequestPrerequisite={() => setIsDetouring(true)}
            />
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
