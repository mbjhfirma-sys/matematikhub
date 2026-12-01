"use client";

import { useCallback, useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MathBoard, type JsxBoard } from "@/components/math-board/MathBoard";
import { drawAxes, drawLinearFunction, drawLabeledPoint } from "@/components/math-board/graph-helpers";
import { graphEquationExploreActivity } from "@/lib/teaching/activities/graph-equation-explore";

const A2_MIN = -4;
const A2_MAX = 4;
const B2_MIN = -6;
const B2_MAX = 6;

/**
 * Renders `graphEquationExploreActivity` — line f is fixed as reference;
 * the student steps line g's own slope (a2) and intercept (b2) and sees,
 * live, which of the manuscript's own three cases results. Plain +/-
 * stepper buttons rather than a draggable JSXGraph slider, deliberately
 * — keeps every control Tab/Enter-operable (this activity's own
 * `accessibilityNotesDa` claim), not mouse-drag-only.
 */
export function GraphEquationExplorer() {
  const [state, setState] = useState(graphEquationExploreActivity.initialState);
  const [exploredA2, setExploredA2] = useState(false);
  const [exploredB2, setExploredB2] = useState(false);
  const model = graphEquationExploreActivity.computeModel(state);

  const draw = useCallback(
    (board: JsxBoard) => {
      drawAxes(board);
      drawLinearFunction(board, state.a1, state.b1, { color: "#5a48d6", name: "f" });
      drawLinearFunction(board, state.a2, state.b2, { color: "#e07a5f", name: "g" });
      if (model.intersection.kind === "unique") {
        drawLabeledPoint(board, model.intersection.x, model.intersection.y, { color: "#1f2937" });
      }
    },
    [state, model.intersection],
  );

  const caseLabelDa =
    model.intersection.kind === "unique" ? "Ét skæringspunkt" : model.intersection.kind === "none" ? "Parallelle linjer — ingen løsning" : "Samme linje — uendeligt mange løsninger";

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">Prøv selv: ændre linje g, og se hvornår de to linjer skærer, er parallelle, eller er den samme linje.</p>

      <div className="flex flex-wrap items-end gap-6">
        <Stepper
          label="Hældning for g (a2)"
          value={state.a2}
          min={A2_MIN}
          max={A2_MAX}
          step={1}
          onChange={(a2) => {
            setExploredA2(true);
            setState((s) => ({ ...s, a2 }));
          }}
        />
        <Stepper
          label="Konstant for g (b2)"
          value={state.b2}
          min={B2_MIN}
          max={B2_MAX}
          step={1}
          onChange={(b2) => {
            setExploredB2(true);
            setState((s) => ({ ...s, b2 }));
          }}
        />
      </div>

      <MathBoard
        draw={draw}
        viewBounds={[-8, 8, -8, 8]}
        ariaLabel={`Koordinatsystem med den faste linje f og den justerbare linje g. ${caseLabelDa}.`}
        className="h-72 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
      />

      <p className="text-center text-sm font-semibold text-neutral-900 dark:text-white">{caseLabelDa}</p>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{graphEquationExploreActivity.explainDa(state, model)}</p>

      {exploredA2 && exploredB2 && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {graphEquationExploreActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}

      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">Nu skal du selv aflæse et skæringspunkt og finde løsningen — uden skyderne først.</p>
    </div>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  step,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-400 uppercase">{label}</span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" aria-label={`Formindsk ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
          <Minus size={15} />
        </Button>
        <span className="w-10 text-center text-lg font-semibold text-neutral-900 dark:text-white">{value}</span>
        <Button variant="secondary" aria-label={`Forøg ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>
          <Plus size={15} />
        </Button>
      </div>
    </div>
  );
}
