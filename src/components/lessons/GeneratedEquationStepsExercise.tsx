"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ArrowRightCircle, AlertTriangle, XCircle, HelpCircle, ListChecks, Clock, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { RemediationPanel } from "@/components/lessons/RemediationPanel";
import {
  getOrCreateActiveInstance,
  submitGeneratedEquationStep,
  markGeneratedHintUsed,
  type GeneratedEquationStep,
  type RemediationPayload,
} from "@/lib/exercise-generation/actions";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";
import type { ValidationResult } from "@/lib/validation/linear-equations";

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

const RESULT_LABELS: Record<ValidationResult, string> = {
  correct: "Rigtigt",
  valid_incomplete: "Gyldigt, men ikke færdigt endnu",
  arithmetic_slip: "Der ser ud til at være en regnefejl",
  invalid_transformation: "Denne omskrivning er ikke gyldig",
  uncertain: "Kunne ikke tolkes — prøv at skrive det med et lighedstegn",
};
const RESULT_COLOR: Record<ValidationResult, string> = {
  correct: "text-emerald-600 dark:text-emerald-400",
  valid_incomplete: "text-blue-600 dark:text-blue-400",
  arithmetic_slip: "text-amber-600 dark:text-amber-400",
  invalid_transformation: "text-red-600 dark:text-red-400",
  uncertain: "text-neutral-500",
};
const RESULT_ICON: Record<ValidationResult, typeof CheckCircle2> = {
  correct: CheckCircle2,
  valid_incomplete: ArrowRightCircle,
  arithmetic_slip: AlertTriangle,
  invalid_transformation: XCircle,
  uncertain: HelpCircle,
};

/**
 * The dynamic-generation counterpart to `EquationStepsExercise.tsx` — same
 * interaction (write successive equation lines, each graded independently
 * via `validateLinearEquationStep`), but the equation itself comes from
 * `linear-equation.two-step.v1` at runtime, and the full transcript of past
 * attempts is persisted in `exercise_instances.student_state`, not just
 * local component state — a mid-exercise refresh restores every prior line,
 * not only the completion flag.
 */
export function GeneratedEquationStepsExercise({
  catalogueCode,
  onGraded,
  preview,
  mode,
  practiceRoundId,
}: {
  catalogueCode: string;
  /** Called once completion is reached (including a resumed, already-complete
   * instance) — lets a host step tracker (LessonStepPath) mark this step done
   * without needing its own copy of the completion logic. */
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
  /** "demonstrate" fetches/creates a separate, independently-tracked
   * instance from the student's practise one; see GeneratedNumericExercise's
   * own comment for the full behavior this unlocks. Defaults to "practise". */
  mode?: "practise" | "demonstrate";
  /** Set only when rendered inside a guided practice round (PracticeSession)
   * — see its own comment for why. */
  practiceRoundId?: string;
}) {
  const [loadState, setLoadState] = useState<"loading" | "not_approved" | "ready">("loading");
  const [instance, setInstance] = useState<ClientExerciseInstance | null>(null);
  const [steps, setSteps] = useState<GeneratedEquationStep[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remediation, setRemediation] = useState<RemediationPayload | null>(null);
  const [remediationOccurred, setRemediationOccurred] = useState(false);
  const [lastWrongLatex, setLastWrongLatex] = useState("");
  const [isLoadingFollowUp, setIsLoadingFollowUp] = useState(false);
  // Preview instances are stateless (no exercise_instances row) — see
  // GeneratedNumericExercise's own comment on this same field.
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
    const priorSteps = Array.isArray(result.instance.studentState.steps)
      ? (result.instance.studentState.steps as GeneratedEquationStep[])
      : [];
    setSteps(priorSteps);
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
      setSteps([]);
      setRemediation(null);
      setRemediationOccurred(false);
      setLastWrongLatex("");
      setIsComplete(false);
      setExplanationDa(null);
      setHintUsed(false);
      setPreviewWrongAttempts(0);
      applyActiveInstanceResult(await getOrCreateActiveInstance(catalogueCode, preview, mode, practiceRoundId));
      fieldRef.current?.setValue("");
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

  async function handleCheckStep() {
    const latex = fieldRef.current?.getValue("latex")?.trim() ?? "";
    if (!latex) return;
    setIsChecking(true);
    try {
      const res = await submitGeneratedEquationStep(instance!.id, latex, hintUsed, previewWrongAttempts);
      setSteps((prev) => [...prev, { stepNumber: prev.length + 1, latex, result: res.result, detailDa: res.detailDa }]);
      setRemediation(res.remediation ?? null);
      if (res.remediation) {
        setRemediationOccurred(true);
        setLastWrongLatex(latex);
      }
      if (res.result === "arithmetic_slip" || res.result === "invalid_transformation" || res.result === "uncertain") {
        setPreviewWrongAttempts((n) => n + 1);
      }
      if (res.isComplete) {
        setIsComplete(true);
        if (res.explanationDa) setExplanationDa(res.explanationDa);
      } else {
        fieldRef.current?.setValue("");
        fieldRef.current?.focus();
      }
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {preview && <ExerciseLabel label={`${instance.familyId} (dynamisk genereret)`} />}
      <ExercisePrompt>{instance.promptDa}</ExercisePrompt>

      {steps.length > 0 && (
        <ol className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-3 text-sm dark:border-neutral-800">
          {steps.map((s) => {
            const Icon = RESULT_ICON[s.result];
            return (
              <li key={s.stepNumber} className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <Icon size={15} className={`shrink-0 ${RESULT_COLOR[s.result]}`} />
                  <span className="font-mono">{s.latex}</span>
                  <span className={`text-xs ${RESULT_COLOR[s.result]}`}>{RESULT_LABELS[s.result]}</span>
                </div>
                <span className="pl-[23px] text-xs text-neutral-500">{s.detailDa}</span>
              </li>
            );
          })}
        </ol>
      )}

      {isComplete ? (
        <>
          {explanationDa && <FeedbackLine isCorrect text={explanationDa} />}
          {remediationOccurred && (
            <Button variant="secondary" type="button" onClick={handleFreshFollowUp} disabled={isLoadingFollowUp} isLoading={isLoadingFollowUp} className="w-fit">
              <RefreshCw size={14} /> Prøv en ny, lignende ligning
            </Button>
          )}
        </>
      ) : (
        <>
          <math-field ref={fieldRef} suppressHydrationWarning className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-xl transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900" />
          {remediation && <RemediationPanel instanceId={instance.id} remediation={remediation} params={instance.params} studentValue={lastWrongLatex} />}
          <HintBlock
            hints={instance.hintsDa}
            onShow={() => {
              if (!hintUsed) {
                setHintUsed(true);
                markGeneratedHintUsed(instance.id).catch(() => {});
              }
            }}
          />
          <Button onClick={handleCheckStep} disabled={isChecking} isLoading={isChecking} className="self-start">
            <ListChecks size={15} /> Tjek trin
          </Button>
        </>
      )}
    </div>
  );
}
