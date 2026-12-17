"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { MathText } from "@/components/lessons/MathText";
import { FractionBarDiagram } from "@/components/lessons/FractionBarDiagram";
import { FractionAreaModel } from "@/components/lessons/FractionAreaModel";
import { RemediationPanel } from "@/components/lessons/RemediationPanel";
import {
  getOrCreateActiveInstance,
  submitGeneratedSingleAnswer,
  markGeneratedHintUsed,
  type RemediationPayload,
} from "@/lib/exercise-generation/actions";
import type { FractionMeaningParams } from "@/lib/exercise-generation/families/fraction-meaning";
import type { FractionSimplifyParams } from "@/lib/exercise-generation/families/fraction-simplify";
import type { FractionBinaryOpParams } from "@/lib/exercise-generation/families/fraction-arithmetic";
import type { FractionAlgebraParams, FractionAlgebraCancellationParams } from "@/lib/exercise-generation/families/fraction-algebra";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";

/**
 * The shared widget for all 7 chapter-02 ("Brøkregning") dynamic families —
 * fraction-meaning.visualize.v1, fraction-simplify.reduce.v1, the four
 * fraction-arithmetic.*.v1 operations, and fraction-algebra.simplify.v1.
 * All seven share the same interaction shape (read a prompt and an
 * optional visual aid, enter a fraction as tæller/nævner, get graded),
 * which is exactly why one component serves all of them rather than
 * seven near-identical copies (master prompt's own "prioritize
 * components that support multiple learning objectives") — the only
 * per-family difference is WHICH visual aid (if any) is shown, decided
 * here from `instance.familyId`.
 */
export function GeneratedFractionExercise({
  catalogueCode,
  onGraded,
  preview,
  mode,
  practiceRoundId,
}: {
  catalogueCode: string;
  onGraded?: () => void;
  /** Exercise Studio v2 only — renders this exact widget against a
   * stateless, non-persisted preview instance instead of the student's
   * real one; see preview.ts's own header comment. */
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
  const [numeratorText, setNumeratorText] = useState("");
  const [denominatorText, setDenominatorText] = useState("");
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remediation, setRemediation] = useState<RemediationPayload | null>(null);
  const [remediationOccurred, setRemediationOccurred] = useState(false);
  const [isLoadingFollowUp, setIsLoadingFollowUp] = useState(false);
  // Preview instances are stateless (no exercise_instances row) — see
  // GeneratedNumericExercise's own comment on this same field.
  const [previewWrongAttempts, setPreviewWrongAttempts] = useState(0);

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
      setNumeratorText("");
      setDenominatorText("");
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

  async function handleCheck() {
    if (!numeratorText.trim() || !denominatorText.trim()) return;
    setIsChecking(true);
    try {
      const res = await submitGeneratedSingleAnswer(instance!.id, `${numeratorText.trim()}/${denominatorText.trim()}`, hintUsed, previewWrongAttempts, true);
      setFeedback({ correct: res.correct, reason: res.reason });
      setRemediation(res.remediation ?? null);
      if (res.remediation) setRemediationOccurred(true);
      if (!res.correct) setPreviewWrongAttempts((n) => n + 1);
      if (res.isComplete) {
        setIsComplete(true);
        if (res.explanationDa) setExplanationDa(res.explanationDa);
      }
      // Independent code review finding: an incorrect answer must not let
      // the student retry the same instance indefinitely. The server
      // already replaced it with a fresh, equivalent problem targeting the
      // same skill/sequence position (replaceWithFreshInstance) — swap to
      // it here so that happens automatically, with no manual "try a new
      // problem" step. The just-shown feedback/remediation above still
      // explains the attempt that just happened; only the prompt, visual
      // and answer fields move on to the new instance.
      if (res.replacementInstance) {
        setInstance(res.replacementInstance);
        setNumeratorText("");
        setDenominatorText("");
        setHintUsed(res.replacementInstance.hintUsed);
        setPreviewWrongAttempts(0);
      }
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {preview && <ExerciseLabel label={`${instance.familyId} (dynamisk genereret)`} />}
      <ExercisePrompt>{instance.promptDa}</ExercisePrompt>

      <FractionVisualAid familyId={instance.familyId} params={instance.params} />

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
      ) : (
        <>
          <div className="flex flex-col items-center gap-1">
            <input
              type="text"
              inputMode="numeric"
              value={numeratorText}
              onChange={(e) => setNumeratorText(e.target.value)}
              placeholder="tæller"
              aria-label="Tæller"
              className="w-24 rounded-lg border border-neutral-300 px-3 py-2 text-center text-lg transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
            <div className="h-px w-20 bg-neutral-400 dark:bg-neutral-600" />
            <input
              type="text"
              inputMode="numeric"
              value={denominatorText}
              onChange={(e) => setDenominatorText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCheck();
              }}
              placeholder="nævner"
              aria-label="Nævner"
              className="w-24 rounded-lg border border-neutral-300 px-3 py-2 text-center text-lg transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          </div>
          {feedback && !feedback.correct && (
            <FeedbackLine isCorrect={false} text={feedback.reason ?? "Ikke helt rigtigt endnu — prøv igen."} />
          )}
          {remediation && (
            <RemediationPanel
              instanceId={instance.id}
              remediation={remediation}
              params={instance.params}
              studentValue={`${numeratorText.trim()}/${denominatorText.trim()}`}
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

function FractionVisualAid({ familyId, params }: { familyId: string; params: unknown }) {
  if (familyId === "fraction-meaning.visualize.v1") {
    const p = params as FractionMeaningParams;
    return (
      <div className="flex justify-center rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <FractionBarDiagram denominator={p.denominator} shaded={p.shadedParts} />
      </div>
    );
  }
  if (familyId === "fraction-simplify.reduce.v1" || familyId === "fraction-simplify.extend.v1") {
    const p = params as FractionSimplifyParams;
    return (
      <div className="flex justify-center rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <FractionBarDiagram denominator={p.denominator} shaded={p.numerator} label={`${p.numerator}/${p.denominator}`} />
      </div>
    );
  }
  if (familyId === "fraction-arithmetic.multiplication.v1" || familyId === "fraction-arithmetic.multiplication-groups.v1") {
    const p = params as FractionBinaryOpParams;
    return (
      <div className="flex justify-center rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <FractionAreaModel aNumerator={p.aN} aDenominator={p.aD} bNumerator={p.bN} bDenominator={p.bD} />
      </div>
    );
  }
  if (
    familyId === "fraction-arithmetic.addition.v1" ||
    familyId === "fraction-arithmetic.division.v1" ||
    familyId === "fraction-arithmetic.subtraction.v1" ||
    familyId === "fraction-arithmetic.addition-chocolate.v1" ||
    familyId === "fraction-arithmetic.subtraction-cake.v1" ||
    familyId === "fraction-arithmetic.division-measuring.v1"
  ) {
    const p = params as FractionBinaryOpParams;
    return (
      <div className="flex flex-wrap justify-center gap-4 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <FractionBarDiagram denominator={p.aD} shaded={p.aN} label={`${p.aN}/${p.aD}`} />
        <FractionBarDiagram denominator={p.bD} shaded={p.bN} label={`${p.bN}/${p.bD}`} />
      </div>
    );
  }
  if (familyId === "fraction-algebra.simplify.v1" || familyId === "fraction-algebra.simplify-with-cancellation.v1") {
    const text =
      familyId === "fraction-algebra.simplify.v1"
        ? (() => {
            const p = params as FractionAlgebraParams;
            return `(${p.coeffNumerator}x)/${p.coeffDenominator}`;
          })()
        : (() => {
            const p = params as FractionAlgebraCancellationParams;
            return `(${p.coeffA}x)/(${p.coeffB}x)`;
          })();
    return (
      <p className="rounded-xl border border-neutral-200 p-4 text-center font-mono text-lg text-neutral-800 dark:border-neutral-800 dark:text-neutral-200">
        {text}
      </p>
    );
  }
  return null;
}
