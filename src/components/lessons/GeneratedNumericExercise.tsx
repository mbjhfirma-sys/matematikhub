"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { MathText } from "@/components/lessons/MathText";
import { RemediationPanel } from "@/components/lessons/RemediationPanel";
import { PrerequisiteDetour } from "@/components/lessons/PrerequisiteDetour";
import { GraphicalEquationBoard } from "@/components/lessons/GraphicalEquationBoard";
import { SingleFunctionGraphBoard } from "@/components/lessons/SingleFunctionGraphBoard";
import type { GraphicalSolveParams } from "@/lib/exercise-generation/families/linear-equation-graphical";
import {
  getOrCreateActiveInstance,
  submitGeneratedSingleAnswer,
  markGeneratedHintUsed,
  type RemediationPayload,
} from "@/lib/exercise-generation/actions";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";
import { formatExpandedForm, type PowerMeaningParams } from "@/lib/exercise-generation/families/power-meaning";

/**
 * The shared widget for every single-numeric-answer dynamic family in the
 * HF-MAT-C-01 (arithmetic) chapter — basic-arithmetic.four-operations.v1,
 * negative-numbers.sign-rules.v1, order-of-operations.evaluate.v1,
 * number-representations.convert.v1, and rounding.precision.v1. Each of
 * these families generates genuinely distinct Danish mathematics (per
 * their own lesson manuscript), but all five share the identical
 * interaction shape — read a prompt, type one answer, get graded via the
 * generic `submitGeneratedSingleAnswer` action — so one component serves
 * all five rather than five near-identical copies (master prompt's own
 * "prioritize components that support multiple learning objectives").
 *
 * Deliberately NOT used by number-sets.classify.v1 (multi-select, not a
 * single typed value) or number-line.integer-arithmetic.v1 (needs its own
 * visual number line) — both get their own small widget instead.
 */
export function GeneratedNumericExercise({
  catalogueCode,
  onGraded,
  preview,
  mode,
}: {
  catalogueCode: string;
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
  /** "demonstrate" fetches/creates a separate, independently-tracked
   * instance from the student's practise one, and the server withholds
   * auto-remediation on it until the student explicitly asks for a hint
   * (see actions.ts's own comment on this). Defaults to "practise". */
  mode?: "practise" | "demonstrate";
}) {
  const [loadState, setLoadState] = useState<"loading" | "not_approved" | "ready">("loading");
  const [instance, setInstance] = useState<ClientExerciseInstance | null>(null);
  const [answerText, setAnswerText] = useState("");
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
  // Preview instances are stateless (no exercise_instances row), so the
  // server has no persisted wrongAttempts to read for them — this is the
  // client-side equivalent, read by the server only on the preview path
  // (see actions.ts's own comment); ignored/unused for a real instance,
  // which keeps tracking this itself in the database as before.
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
    getOrCreateActiveInstance(catalogueCode, preview, mode).then((result) => {
      if (!cancelled) applyActiveInstanceResult(result);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `preview` is a fresh object literal on every parent render; its own familyId/seed fields are the real, stable dependency
  }, [catalogueCode, preview?.familyId, preview?.seed, mode]);

  /**
   * "After guided remediation, generate a fresh independent question to
   * verify understanding" (master prompt §4) — the completed instance is
   * already excluded by `getActiveExerciseInstance`'s own query, so
   * calling it again naturally returns a brand-new instance of the same
   * family; this just resets the widget's local state to show it.
   */
  async function handleFreshFollowUp() {
    setIsLoadingFollowUp(true);
    try {
      setAnswerText("");
      setFeedback(null);
      setRemediation(null);
      setRemediationOccurred(false);
      setIsComplete(false);
      setExplanationDa(null);
      setHintUsed(false);
      setPreviewWrongAttempts(0);
      applyActiveInstanceResult(await getOrCreateActiveInstance(catalogueCode, preview, mode));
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

  /**
   * Directive F item 2, steps 6-7 ("return to the original learning
   * objective; generate a new independent assessment question"). The
   * original instance was never touched during the detour (a different
   * lessonId entirely), so "returning" is just clearing the stale wrong-
   * attempt feedback and giving the student a fresh shot at the SAME
   * question — applying what they just practiced, rather than silently
   * swapping in an unrelated one. A dedicated "abandon this instance and
   * force a brand-new one" mechanism doesn't exist yet (would need a
   * schema change — see the ledger's own "exact next development action"
   * for why that's deliberately out of scope this pass).
   */
  function handleReturnFromDetour(result: { succeededIndependently: boolean }) {
    setIsDetouring(false);
    setReturnedFromDetour(result.succeededIndependently ? "independent" : "assisted");
    setFeedback(null);
    setRemediation(null);
  }

  async function handleCheck() {
    if (!answerText.trim()) return;
    setIsChecking(true);
    try {
      const res = await submitGeneratedSingleAnswer(instance!.id, answerText.trim(), hintUsed, previewWrongAttempts);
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
      <NumericVisualAid familyId={instance.familyId} params={instance.params} />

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
          {remediation && (
            <RemediationPanel
              instanceId={instance.id}
              remediation={remediation}
              params={instance.params}
              studentValue={answerText.trim()}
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

/**
 * Most families sharing this widget are a bare "type one number" task by
 * design (the manuscript itself asks for direct computation, nothing to
 * visualize). `power-meaning.evaluate.v1` is the exception found during
 * this pass's educational-quality audit: the lesson's entire point is
 * "a power IS repeated multiplication," but the exercise only showed that
 * fact AFTER the student answered (inside the worked solution), never
 * while they were still doing the arithmetic — exactly the "feels like a
 * traditional Q&A page" pattern the audit was asked to find. Showing the
 * real expansion here (same `formatExpandedForm` the worked solution
 * itself uses, so the two can never disagree) reinforces the definition
 * WHILE the student works, not only after. Extend this switch for another
 * family only once a second one in this shared widget has a comparably
 * concrete, lesson-defining visual to show — not speculatively now.
 */
function NumericVisualAid({ familyId, params }: { familyId: string; params: unknown }) {
  if (familyId === "power-meaning.evaluate.v1") {
    const p = params as PowerMeaningParams;
    return (
      <p className="rounded-xl border border-neutral-200 p-4 text-center font-mono text-base text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">
        {formatExpandedForm(p)}
      </p>
    );
  }
  if (familyId === "linear-equation.graphical-solve.v1") {
    return <GraphicalEquationBoard params={params as GraphicalSolveParams} />;
  }
  if (
    familyId === "function-graph.read-value.v1" ||
    familyId === "function-graph.find-input.v1" ||
    familyId === "linear-function.read-graph.v1"
  ) {
    // Required, not optional, for these: the prompt itself gives no
    // forskrift at all ("på figuren ser du grafen for f") — the graph IS
    // the only source of the answer.
    const p = params as { a: number; b: number };
    return <SingleFunctionGraphBoard a={p.a} b={p.b} />;
  }
  if (familyId === "function-graph.intercepts.v1") {
    // Here the forskrift IS also stated in the prompt text, so this is a
    // reinforcing visual, not the only path to the answer — still built
    // from the exact same real params, never a generic placeholder.
    const p = params as { a: number; b: number };
    return <SingleFunctionGraphBoard a={p.a} b={p.b} />;
  }
  return null;
}
