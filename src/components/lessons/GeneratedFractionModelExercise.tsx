"use client";

import { useEffect, useState } from "react";
import { Clock, CheckCircle2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { MathText } from "@/components/lessons/MathText";
import { RemediationPanel } from "@/components/lessons/RemediationPanel";
import {
  getOrCreateActiveInstance,
  submitGeneratedSingleAnswer,
  markGeneratedHintUsed,
  type RemediationPayload,
} from "@/lib/exercise-generation/actions";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";

type BuildModelParams = { denominator: number; numerator: number };

/**
 * fraction-meaning.build-model.v1's widget — UNIFIED LEARNING EXPERIENCE
 * directive §10: "when asking the student to build a model, provide an
 * actual usable model, not just large text-answer fields." A row of
 * `denominator` equal, clickable parts the student shades/unshades
 * themselves, not a figure they only read. Graded by COUNT (how many
 * parts are shaded), submitted through the exact same
 * `submitGeneratedSingleAnswer` text-answer pipeline every other
 * single-value family already uses (`String(shaded.size)`) — the new
 * part is the INPUT modality, not a second grading mechanism.
 *
 * Modeled on GeneratedPointPlacementExercise.tsx's shape (another
 * click/interaction-based widget, not a typed field) rather than
 * GeneratedNumericExercise.tsx — this objective doesn't need the
 * prerequisite-detour machinery, so the simpler template is the honest
 * fit, not a partially-used copy of the larger one.
 */
export function GeneratedFractionModelExercise({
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
  const [shaded, setShaded] = useState<Set<number>>(new Set());
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remediation, setRemediation] = useState<RemediationPayload | null>(null);
  const [remediationOccurred, setRemediationOccurred] = useState(false);
  const [isLoadingFollowUp, setIsLoadingFollowUp] = useState(false);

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
    setShaded(new Set());
    setLoadState("ready");
  }

  useEffect(() => {
    let cancelled = false;
    getOrCreateActiveInstance(catalogueCode, preview, "practise", practiceRoundId).then((result) => {
      if (!cancelled) applyActiveInstanceResult(result);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `preview` is a fresh object literal on every parent render; its own familyId/seed fields are the real, stable dependency
  }, [catalogueCode, preview?.familyId, preview?.seed, practiceRoundId]);

  async function handleFreshFollowUp() {
    setIsLoadingFollowUp(true);
    try {
      setFeedback(null);
      setRemediation(null);
      setRemediationOccurred(false);
      setIsComplete(false);
      setExplanationDa(null);
      setHintUsed(false);
      applyActiveInstanceResult(await getOrCreateActiveInstance(catalogueCode, preview, "practise", practiceRoundId));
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

  const { denominator } = instance.params as BuildModelParams;

  function toggle(index: number) {
    setShaded((prev) => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index);
      else next.add(index);
      return next;
    });
  }

  async function handleCheck() {
    setIsChecking(true);
    try {
      const res = await submitGeneratedSingleAnswer(instance!.id, String(shaded.size), hintUsed);
      setFeedback({ correct: res.correct, reason: res.reason });
      setRemediation(res.remediation ?? null);
      if (res.remediation) setRemediationOccurred(true);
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
      ) : (
        <>
          <div role="group" aria-label={`Model med ${denominator} lige store dele`} className="flex flex-wrap gap-1.5">
            {Array.from({ length: denominator }, (_, i) => {
              const isShaded = shaded.has(i);
              return (
                <button
                  key={i}
                  type="button"
                  aria-pressed={isShaded}
                  aria-label={`Del ${i + 1}`}
                  onClick={() => toggle(i)}
                  className={
                    isShaded
                      ? "h-10 w-10 rounded-md border-2 border-brand-600 bg-brand-500"
                      : "h-10 w-10 rounded-md border-2 border-neutral-300 bg-white transition-colors hover:border-brand-400 dark:border-neutral-700 dark:bg-neutral-900"
                  }
                />
              );
            })}
          </div>
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            {shaded.size} af {denominator} dele markeret
          </p>

          {feedback && !feedback.correct && (
            <FeedbackLine isCorrect={false} text={feedback.reason ?? "Ikke helt rigtigt endnu — prøv igen."} />
          )}
          {remediation && (
            <RemediationPanel instanceId={instance.id} remediation={remediation} params={instance.params} studentValue={String(shaded.size)} />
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
