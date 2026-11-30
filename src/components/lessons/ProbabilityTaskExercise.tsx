"use client";

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ListChecks, Play, FastForward } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { submitInteractiveExercise } from "@/lib/lessons/content-block-actions";
import type { ClientInteractiveExerciseContent } from "@/lib/lessons/content-blocks";
import type { GradedResult } from "@/components/lessons/GradedBlockSteps";
import { computeProbabilityStat, type ProbabilityStatKey } from "@/lib/validation/probability-task";

type Content = Extract<ClientInteractiveExerciseContent, { kind: "probability_task" }>;

const STEP_LABEL_DA: Record<ProbabilityStatKey, string> = {
  frequency: "den observerede (frekventielle) sandsynlighed",
  theoretical: "den teoretiske sandsynlighed",
};

// A genuine running simulation — trials reveal one at a time with a live
// tally, not a static pre-printed list — but the sequence itself is fixed
// and authored (see probability-task.ts), never a fresh random draw per
// load, so the correct frequency is always a stable, re-derivable fact.
export function ProbabilityTaskExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Content;
  onGraded: (result: GradedResult) => void;
}) {
  const [revealedCount, setRevealedCount] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [confirmed, setConfirmed] = useState<{ stat: ProbabilityStatKey; value: number }[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const allRevealed = revealedCount >= content.trials.length;
  const currentStat = content.askFor[stepIndex];
  const revealedSuccessCount = content.trials.slice(0, revealedCount).filter((t) => t === content.successLabel).length;

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  function startSimulation() {
    if (isRunning || allRevealed) return;
    setIsRunning(true);
    const delayMs = content.trials.length > 30 ? 40 : 150;
    intervalRef.current = setInterval(() => {
      setRevealedCount((n) => {
        const next = n + 1;
        if (next >= content.trials.length && intervalRef.current) {
          clearInterval(intervalRef.current);
          setIsRunning(false);
        }
        return next;
      });
    }, delayMs);
  }

  function revealAll() {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setIsRunning(false);
    setRevealedCount(content.trials.length);
  }

  async function submitStep() {
    setIsChecking(true);
    setFeedbackText(null);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "probability_task", step: currentStat, value: inputValue, hintUsed });
      if (res.kind !== "probability_task") return;
      if (res.isCorrect) {
        const value = computeProbabilityStat(content, currentStat);
        setConfirmed((prev) => [...prev, { stat: currentStat, value }]);
        setInputValue("");
        if (res.isComplete) {
          setIsComplete(true);
          onGraded({ correctCount: content.askFor.length, totalCount: content.askFor.length });
          if (res.explanationDa) setExplanationDa(res.explanationDa);
        } else {
          setStepIndex((i) => i + 1);
        }
      } else {
        setFeedbackText("Ikke korrekt endnu — tjek din udregning og prøv igen.");
      }
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Sandsynlighedssimulator" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>

      <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <div className="mb-3 flex flex-wrap gap-1.5">
          {content.trials.slice(0, revealedCount).map((t, i) => (
            <span
              key={i}
              className={`flex h-7 w-7 items-center justify-center rounded-md text-xs font-bold ${
                t === content.successLabel
                  ? "bg-brand-600 text-white"
                  : "bg-neutral-200 text-neutral-600 dark:bg-neutral-700 dark:text-neutral-300"
              }`}
            >
              {t}
            </span>
          ))}
          {!allRevealed &&
            Array.from({ length: content.trials.length - revealedCount }).map((_, i) => (
              <span key={`pending-${i}`} className="h-7 w-7 rounded-md border border-dashed border-neutral-300 dark:border-neutral-700" />
            ))}
        </div>

        <p className="text-sm text-neutral-600 dark:text-neutral-400">
          {content.successLabelDa} indtil nu: {revealedSuccessCount} / {revealedCount}
          {revealedCount > 0 && ` (${Math.round((revealedSuccessCount / revealedCount) * 1000) / 10}%)`}
        </p>

        {!allRevealed && (
          <div className="mt-3 flex gap-2">
            <Button variant="secondary" onClick={startSimulation} disabled={isRunning}>
              <Play size={14} /> {revealedCount === 0 ? "Start simulation" : "Fortsæt"}
            </Button>
            <Button variant="ghost" onClick={revealAll}>
              <FastForward size={14} /> Vis alle med det samme
            </Button>
          </div>
        )}
      </div>

      {isComplete ? (
        explanationDa && <FeedbackLine isCorrect text={explanationDa} />
      ) : (
        allRevealed && (
          <>
            {confirmed.length > 0 && (
              <div className="flex flex-col gap-1 text-sm text-emerald-700 dark:text-emerald-400">
                {confirmed.map(({ stat, value }) => (
                  <p key={stat} className="flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> {STEP_LABEL_DA[stat]} er {Math.round(value * 1000) / 1000}.
                  </p>
                ))}
              </div>
            )}

            <div className="flex flex-col gap-2">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                Angiv {STEP_LABEL_DA[currentStat]} (som decimaltal mellem 0 og 1).
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  placeholder="?"
                  className="w-32 rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
                />
                <Button onClick={submitStep} disabled={isChecking || !inputValue.trim()} isLoading={isChecking}>
                  <ListChecks size={15} /> Tjek
                </Button>
              </div>
            </div>

            {feedbackText && <FeedbackLine isCorrect={false} text={feedbackText} />}
            <HintBlock hints={[content.hintDa]} onShow={() => setHintUsed(true)} />
          </>
        )
      )}
    </div>
  );
}
