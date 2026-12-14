"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Clock, CheckCircle2, RefreshCw, ArrowLeft, ArrowRight } from "lucide-react";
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

type Landmark = "min" | "q1" | "median" | "q3" | "max";
const LANDMARKS: readonly Landmark[] = ["min", "q1", "median", "q3", "max"];
const LANDMARK_LABEL: Record<Landmark, string> = { min: "min", q1: "Q1", median: "median", q3: "Q3", max: "max" };
const BRAND_COLOR = "#5a48d6";
const BRAND_LIGHT = "#8b7ae7";
const MEDIAN_COLOR = "#dc2626";
const BOX_HALF_HEIGHT = 0.3;

type BoxplotConstructParams = { min: number; q1: number; median: number; q3: number; max: number };

/**
 * Phase 2 §3's genuine construction widget for `statistics-boxplot.
 * construct.v1` (HF-MAT-C-19-18) — the student is handed the five
 * labeled landmarks as TEXT (in `instance.promptDa`) and must place all
 * five as real, draggable JSXGraph points on a shared number line. Every
 * point is y-locked to the axis (`drawDraggablePoint`'s `lockY: 0`) —
 * the box/median/whiskers are built from the live point OBJECTS (or a
 * function of their `.X()`), so the shape redraws itself as the student
 * drags, exactly like `StatisticalChartBoard.tsx`'s own
 * `drawBoxplotAt`, just with moving landmarks instead of fixed ones.
 * Submits the five x-positions as an ordered `string[5]`
 * (min, q1, median, q3, max) — `gradeAnswerField`'s existing
 * `ordered_list` case grades it, no new grading code.
 */
export function GeneratedBoxplotConstructionExercise({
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
  const [positions, setPositions] = useState<Record<Landmark, number>>({ min: 0, q1: 0, median: 0, q3: 0, max: 0 });
  const [feedback, setFeedback] = useState<{ correct: boolean; reason?: string } | null>(null);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [remediation, setRemediation] = useState<RemediationPayload | null>(null);
  const [remediationOccurred, setRemediationOccurred] = useState(false);
  const [isLoadingFollowUp, setIsLoadingFollowUp] = useState(false);
  const pointsRef = useRef<Record<Landmark, JsxBoard | null>>({ min: null, q1: null, median: null, q3: null, max: null });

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
    setPositions({ min: 0, q1: 0, median: 0, q3: 0, max: 0 });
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

  const params = instance?.params as BoxplotConstructParams | undefined;
  const boardMax = params ? params.max + 3 : 10;

  const draw = useCallback(
    (board: JsxBoard) => {
      drawAxes(board, { xLabel: "Rejsetid (minutter)" });
      for (const landmark of LANDMARKS) {
        pointsRef.current[landmark] = drawDraggablePoint(board, [0, 0], (x) => setPositions((prev) => ({ ...prev, [landmark]: Math.round(x) })), {
          name: LANDMARK_LABEL[landmark],
          lockY: 0,
          color: landmark === "median" ? MEDIAN_COLOR : BRAND_COLOR,
        });
      }
      const minP = pointsRef.current.min;
      const q1P = pointsRef.current.q1;
      const medianP = pointsRef.current.median;
      const q3P = pointsRef.current.q3;
      const maxP = pointsRef.current.max;
      board.create("segment", [minP, q1P], { strokeColor: BRAND_COLOR, strokeWidth: 2 });
      board.create("segment", [q3P, maxP], { strokeColor: BRAND_COLOR, strokeWidth: 2 });
      board.create(
        "polygon",
        [
          [() => q1P.X(), -BOX_HALF_HEIGHT],
          [() => q1P.X(), BOX_HALF_HEIGHT],
          [() => q3P.X(), BOX_HALF_HEIGHT],
          [() => q3P.X(), -BOX_HALF_HEIGHT],
        ],
        { fillColor: BRAND_LIGHT, fillOpacity: 0.25, vertices: { visible: false }, borders: { strokeColor: BRAND_COLOR, strokeWidth: 2 } },
      );
      board.create(
        "segment",
        [
          [() => medianP.X(), -BOX_HALF_HEIGHT],
          [() => medianP.X(), BOX_HALF_HEIGHT],
        ],
        { strokeColor: MEDIAN_COLOR, strokeWidth: 2 },
      );
      // Deliberately empty deps: the board is created exactly once per
      // instance, never torn down on every nudge/drag.
    },
    [],
  );

  function nudge(landmark: Landmark, dx: number) {
    const point = pointsRef.current[landmark];
    if (!point) return;
    // Base the next position on React state, not `point.X()` — a point
    // whose y-coordinate is a JSXGraph function-coordinate (`lockY`)
    // does not reliably report its post-`moveTo()` x back through
    // `.X()` on the next read (confirmed empirically: every nudge
    // landed at the same position regardless of click count, because
    // each one re-read a stale `0`). State is the reliable source here.
    setPositions((prev) => {
      const nextX = Math.max(-2, Math.min(boardMax, prev[landmark] + dx));
      point.moveTo([nextX, 0]);
      return { ...prev, [landmark]: nextX };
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
      const submission = LANDMARKS.map((l) => String(positions[l]));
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
            viewBounds={[-2, boardMax, -3, 3]}
            ariaLabel="Talakse til konstruktion af boksplot med fem flytbare punkter: min, Q1, median, Q3, max"
            className="h-64 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
          />

          <div className="flex flex-col gap-2">
            {LANDMARKS.map((landmark) => (
              <div key={landmark} className="flex items-center gap-3">
                <span className="w-20 text-sm text-neutral-500 dark:text-neutral-400">{LANDMARK_LABEL[landmark]}:</span>
                <span className="w-10 font-mono font-semibold text-neutral-900 dark:text-white">{positions[landmark]}</span>
                <Button variant="secondary" aria-label={`Flyt ${LANDMARK_LABEL[landmark]} til venstre`} onClick={() => nudge(landmark, -1)}>
                  <ArrowLeft size={15} />
                </Button>
                <Button variant="secondary" aria-label={`Flyt ${LANDMARK_LABEL[landmark]} til højre`} onClick={() => nudge(landmark, 1)}>
                  <ArrowRight size={15} />
                </Button>
              </div>
            ))}
          </div>

          {feedback && !feedback.correct && (
            <FeedbackLine isCorrect={false} text={feedback.reason ?? "Ikke helt rigtigt endnu — prøv igen."} />
          )}
          {remediation && (
            <RemediationPanel instanceId={instance.id} remediation={remediation} params={instance.params} studentValue={LANDMARKS.map((l) => positions[l]).join(",")} />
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
