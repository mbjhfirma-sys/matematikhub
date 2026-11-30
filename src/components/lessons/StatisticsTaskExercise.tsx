"use client";

import { useState } from "react";
import { CheckCircle2, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { submitInteractiveExercise } from "@/lib/lessons/content-block-actions";
import type { ClientInteractiveExerciseContent } from "@/lib/lessons/content-blocks";
import type { GradedResult } from "@/components/lessons/GradedBlockSteps";
import { STAT_NAME_DA, toSorted, computeStat, type StatKey } from "@/lib/validation/statistics-task";

type Content = Extract<ClientInteractiveExerciseContent, { kind: "statistics_task" }>;

const WIDTH = 560;
const HEIGHT = 110;
const MARGIN = 24;
const AXIS_Y = 60;

const MARKER_COLORS: Record<StatKey, string> = {
  median: "#7c3aed",
  q1: "#0891b2",
  q3: "#0891b2",
  mean: "#ea580c",
  range: "#64748b",
  iqr: "#64748b",
};

// A plain, self-controlled SVG dot-plot rather than GeoGebra — this is a
// one-dimensional scatter with progressively revealed vertical markers, not
// a construction that needs a general-purpose CAS canvas, so a dependency
// this project doesn't otherwise need for the task would be unjustified.
function DotPlot({ dataset, confirmed }: { dataset: number[]; confirmed: { stat: StatKey; value: number }[] }) {
  const sorted = toSorted(dataset);
  const min = sorted[0];
  const max = sorted[sorted.length - 1];
  const span = max - min || 1;
  const x = (v: number) => MARGIN + ((v - min) / span) * (WIDTH - 2 * MARGIN);

  return (
    <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" role="img" aria-label={`Talrække: ${sorted.join(", ")}`}>
      <line x1={MARGIN} y1={AXIS_Y} x2={WIDTH - MARGIN} y2={AXIS_Y} stroke="currentColor" strokeWidth={1.5} className="text-neutral-300 dark:text-neutral-600" />
      {sorted.map((v, i) => (
        <g key={i}>
          <circle cx={x(v)} cy={AXIS_Y} r={5} className="fill-neutral-700 dark:fill-neutral-300" />
          <text x={x(v)} y={AXIS_Y + 20} textAnchor="middle" className="fill-neutral-500 text-[11px] dark:fill-neutral-400">
            {v}
          </text>
        </g>
      ))}
      {confirmed.map(({ stat, value }) => (
        <g key={stat}>
          <line x1={x(value)} y1={10} x2={x(value)} y2={AXIS_Y} stroke={MARKER_COLORS[stat]} strokeWidth={2} strokeDasharray="4 3" />
          <text x={x(value)} y={8} textAnchor="middle" className="text-[11px] font-semibold" fill={MARKER_COLORS[stat]}>
            {stat.toUpperCase()}
          </text>
        </g>
      ))}
    </svg>
  );
}

// A sequential scaffold over content.askFor — same pattern as
// TriangleTaskExercise (each step graded and revealed in order, confirmed
// facts accumulate visually) generalized to a variable-length step list
// instead of a fixed 3-step one.
export function StatisticsTaskExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Content;
  onGraded: (result: GradedResult) => void;
}) {
  const [stepIndex, setStepIndex] = useState(0);
  const [confirmed, setConfirmed] = useState<{ stat: StatKey; value: number }[]>([]);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [inputValue, setInputValue] = useState("");

  const currentStat = content.askFor[stepIndex];

  async function submitStep() {
    setIsChecking(true);
    setFeedbackText(null);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "statistics_task", step: currentStat, value: inputValue, hintUsed });
      if (res.kind !== "statistics_task") return;
      if (res.isCorrect) {
        // Re-derived client-side from the (non-secret) dataset for the
        // dot-plot marker — not trusting the student's own typed string,
        // which may be formatted differently (comma decimal, etc.) from
        // the canonical value.
        const value = computeStat(content.dataset, currentStat);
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
      <ExerciseLabel label="Statistik-udforsker" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">Datasæt: {content.dataset.join(", ")}</p>

      <div className="rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
        <DotPlot dataset={content.dataset} confirmed={confirmed} />
      </div>

      {isComplete ? (
        explanationDa && <FeedbackLine isCorrect text={explanationDa} />
      ) : (
        <>
          {confirmed.length > 0 && (
            <div className="flex flex-col gap-1 text-sm text-emerald-700 dark:text-emerald-400">
              {confirmed.map(({ stat, value }) => (
                <p key={stat} className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} /> {STAT_NAME_DA[stat]} er {Math.round(value * 100) / 100}.
                </p>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-2">
            <p className="text-sm text-neutral-700 dark:text-neutral-300">Find {STAT_NAME_DA[currentStat]}.</p>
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
      )}
    </div>
  );
}
