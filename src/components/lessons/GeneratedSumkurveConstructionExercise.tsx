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

const BRAND_COLOR = "#5a48d6";

type SumkurveConstructParams = { boundaries: number[]; frequenciesPercent: number[] };

/**
 * Phase 2 §3's genuine construction widget for `grouped-stats.
 * sumkurve-construct.v1` (HF-MAT-C-20-10) — the student is given the
 * frequency table as TEXT (`instance.promptDa`) and must place every
 * one of the curve's n+1 breakpoints as real, draggable 2D JSXGraph
 * points. Only one point is "active" for the 4 nudge buttons at a
 * time (same convention `GeneratedPointPlacementExercise.tsx` already
 * uses for its single point), with Forrige/Næste buttons to switch
 * which one — mouse/touch drag works on every point regardless of
 * which is active. The connecting segments are built from the live
 * point OBJECTS, so the curve redraws itself as points move. Submits
 * the flattened `[x0, y0, x1, y1, ...]` coordinates as a `string[]` —
 * `gradeAnswerField`'s existing `ordered_list` case grades it.
 */
export function GeneratedSumkurveConstructionExercise({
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
  const [coords, setCoords] = useState<[number, number][]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remediation, setRemediation] = useState<RemediationPayload | null>(null);
  const [remediationOccurred, setRemediationOccurred] = useState(false);
  const [isLoadingFollowUp, setIsLoadingFollowUp] = useState(false);
  const pointsRef = useRef<JsxBoard[]>([]);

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
    const params = result.instance.params as SumkurveConstructParams;
    setCoords(params.boundaries.map(() => [params.boundaries[0], 0]));
    setActiveIndex(0);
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

  const params = instance?.params as SumkurveConstructParams | undefined;
  const n = params ? params.boundaries.length : 0;
  const xMin = params ? params.boundaries[0] - 2 : -2;
  const xMax = params ? params.boundaries[params.boundaries.length - 1] + 2 : 10;

  const draw = useCallback(
    (board: JsxBoard) => {
      drawAxes(board, { xLabel: "Rejsetid (minutter)", yLabel: "Kumuleret frekvens (%)" });
      const startX = params ? params.boundaries[0] : 0;
      const points: JsxBoard[] = [];
      for (let i = 0; i < n; i++) {
        points.push(
          drawDraggablePoint(board, [startX, 0], (x, y) => setCoords((prev) => prev.map((c, idx) => (idx === i ? [Math.round(x), Math.round(y)] : c))), {
            name: `P${i}`,
            color: BRAND_COLOR,
          }),
        );
      }
      pointsRef.current = points;
      for (let i = 0; i < n - 1; i++) {
        board.create("segment", [points[i], points[i + 1]], { strokeColor: BRAND_COLOR, strokeWidth: 2 });
      }
      // Depends on `n`/`params`, NOT `[]` — unlike
      // `GeneratedPointPlacementExercise.tsx`'s fixed board, this one's
      // point COUNT varies with the generated instance (`n` intervals),
      // so the board must rebuild (`MathBoard`'s own documented
      // contract: "recreates itself whenever `draw` changes identity")
      // once the real instance — and therefore the real `n`/`startX` —
      // is known, and again on every "prøv en ny opgave" follow-up
      // (`params` is a stable reference for the whole lifetime of one
      // instance, so this doesn't rebuild on every nudge/drag).
    },
    [n, params],
  );

  function nudge(dx: number, dy: number) {
    const point = pointsRef.current[activeIndex];
    if (!point) return;
    setCoords((prev) => {
      const [prevX, prevY] = prev[activeIndex];
      const nextX = Math.max(xMin, Math.min(xMax, prevX + dx));
      const nextY = Math.max(-10, Math.min(110, prevY + dy));
      point.moveTo([nextX, nextY]);
      return prev.map((c, idx) => (idx === activeIndex ? [nextX, nextY] : c));
    });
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
      const submission = coords.flatMap(([x, y]) => [String(x), String(y)]);
      const res = await submitGeneratedSingleAnswer(instance!.id, submission, hintUsed);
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
            viewBounds={[xMin, xMax, -10, 110]}
            ariaLabel="Koordinatsystem til konstruktion af sumkurve med flytbare punkter"
            className="h-72 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
          />

          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={() => setActiveIndex((i) => Math.max(0, i - 1))} disabled={activeIndex === 0}>
              Forrige punkt
            </Button>
            <span className="text-sm text-neutral-500 dark:text-neutral-400">
              P{activeIndex}: <span className="font-mono font-semibold text-neutral-900 dark:text-white">({coords[activeIndex]?.[0] ?? 0}, {coords[activeIndex]?.[1] ?? 0})</span>
            </span>
            <Button variant="secondary" onClick={() => setActiveIndex((i) => Math.min(n - 1, i + 1))} disabled={activeIndex === n - 1}>
              Næste punkt
            </Button>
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
            <RemediationPanel instanceId={instance.id} remediation={remediation} params={instance.params} studentValue={coords.map(([x, y]) => `(${x},${y})`).join(",")} />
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
