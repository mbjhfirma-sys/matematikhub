"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, CheckCircle2, RefreshCw, ArrowDown, ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { MathText } from "@/components/lessons/MathText";
import { RemediationPanel } from "@/components/lessons/RemediationPanel";
import { MathBoard, type JsxBoard } from "@/components/math-board/MathBoard";
import { drawAxes, drawDraggablePoint } from "@/components/math-board/graph-helpers";
import {
  getOrCreateActiveInstance,
  submitGeneratedSingleAnswer,
  markGeneratedHintUsed,
  type RemediationPayload,
} from "@/lib/exercise-generation/actions";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";

const BOARD_BOUNDS = 6;

/**
 * Directive H item 4's own "wire the existing draggable-point capability
 * into real exercise families" — the shared widget for every family
 * whose answer is a placed point rather than a typed number
 * (`coordinate-system.plot-point.v1`, `function-graph.construct.v1`).
 * Mouse-drag works (JSXGraph's own interaction, snapped to the whole-
 * unit grid), but the GUARANTEED, keyboard-operable path is the four
 * nudge buttons — matching this project's existing stepper convention
 * (`GrowthFactorExplorer.tsx` etc.) rather than relying on drag alone.
 */
export function GeneratedPointPlacementExercise({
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
  const [coords, setCoords] = useState<[number, number]>([0, 0]);
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remediation, setRemediation] = useState<RemediationPayload | null>(null);
  const [remediationOccurred, setRemediationOccurred] = useState(false);
  const [isLoadingFollowUp, setIsLoadingFollowUp] = useState(false);
  const pointRef = useRef<JsxBoard | null>(null);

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
    setCoords([0, 0]);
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

  const draw = useCallback((board: JsxBoard) => {
    drawAxes(board);
    pointRef.current = drawDraggablePoint(board, [0, 0], (x, y) => setCoords([Math.round(x), Math.round(y)]), { name: "P" });
    // Deliberately empty deps: the board is created exactly once per
    // instance, never torn down on every nudge/drag (see MathBoard's own
    // `draw`-identity dependency).
  }, []);

  function nudge(dx: number, dy: number) {
    const point = pointRef.current;
    if (!point) return;
    const nextX = Math.max(-BOARD_BOUNDS, Math.min(BOARD_BOUNDS, point.X() + dx));
    const nextY = Math.max(-BOARD_BOUNDS, Math.min(BOARD_BOUNDS, point.Y() + dy));
    point.moveTo([nextX, nextY]);
    setCoords([nextX, nextY]);
  }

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

  async function handleCheck() {
    setIsChecking(true);
    try {
      const res = await submitGeneratedSingleAnswer(instance!.id, `${coords[0]},${coords[1]}`, hintUsed);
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
          <MathBoard
            draw={draw}
            viewBounds={[-BOARD_BOUNDS, BOARD_BOUNDS, -BOARD_BOUNDS, BOARD_BOUNDS]}
            ariaLabel={`Koordinatsystem med et flytbart punkt P, i øjeblikket ved (${coords[0]}, ${coords[1]})`}
            className="h-72 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
          />

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              Punktets placering: <span className="font-mono font-semibold text-neutral-900 dark:text-white">({coords[0]}, {coords[1]})</span>
            </span>
            <div className="flex items-center gap-1">
              <Button variant="secondary" aria-label="Flyt punkt til venstre" onClick={() => nudge(-1, 0)}>
                <ArrowLeft size={15} />
              </Button>
              <Button variant="secondary" aria-label="Flyt punkt til højre" onClick={() => nudge(1, 0)}>
                <ArrowRight size={15} />
              </Button>
              <Button variant="secondary" aria-label="Flyt punkt op" onClick={() => nudge(0, 1)}>
                <ArrowUp size={15} />
              </Button>
              <Button variant="secondary" aria-label="Flyt punkt ned" onClick={() => nudge(0, -1)}>
                <ArrowDown size={15} />
              </Button>
            </div>
          </div>

          {feedback && !feedback.correct && (
            <FeedbackLine isCorrect={false} text={feedback.reason ?? "Ikke helt rigtigt endnu — prøv igen."} />
          )}
          {remediation && (
            <RemediationPanel instanceId={instance.id} remediation={remediation} params={instance.params} studentValue={`${coords[0]},${coords[1]}`} />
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
