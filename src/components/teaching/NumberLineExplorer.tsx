"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { NumberLineDiagram } from "@/components/lessons/NumberLineDiagram";
import {
  numberLineExploreActivity,
  MIN_START,
  MAX_START,
  MIN_DELTA,
  MAX_DELTA,
  MIN_COMPARE,
  MAX_COMPARE,
  type NumberLineExploreMode,
} from "@/lib/teaching/activities/number-line-explore";

/**
 * Renders `numberLineExploreActivity` — reuses `NumberLineDiagram` (the
 * exact same component the real assessment widget draws) for the
 * illustration, so what a student explores here and what they later see
 * on the graded number-line exercise are visually identical, never a
 * second, differently-drawn number line. Teaching mode always reveals
 * the full movement (`revealMovement`) — there is no assessment evidence
 * to protect here, unlike the graded widget's own pre-answer view.
 */
export function NumberLineExplorer() {
  const [state, setState] = useState(numberLineExploreActivity.initialState);
  const [exploredMovement, setExploredMovement] = useState(false);
  const [exploredCompare, setExploredCompare] = useState(false);
  const model = numberLineExploreActivity.computeModel(state);

  const diagramParams =
    model.mode === "movement" ? { template: "movement" as const, start: model.start, delta: model.delta } : { template: "compare" as const, a: model.compareA, b: model.compareB };

  function setMode(mode: NumberLineExploreMode) {
    if (mode === "movement") setExploredMovement(true);
    else setExploredCompare(true);
    setState((s) => ({ ...s, mode }));
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Prøv selv: flyt dig på tallinjen, eller sammenlign to tal — og se hvorfor positionen afgør størrelsen, ikke cifrene.
      </p>

      <div className="flex gap-2" role="group" aria-label="Vælg tilstand">
        <Button variant={model.mode === "movement" ? "primary" : "secondary"} aria-pressed={model.mode === "movement"} onClick={() => setMode("movement")}>
          Bevægelse
        </Button>
        <Button variant={model.mode === "compare" ? "primary" : "secondary"} aria-pressed={model.mode === "compare"} onClick={() => setMode("compare")}>
          Sammenligning
        </Button>
      </div>

      {model.mode === "movement" ? (
        <div className="flex flex-wrap gap-6">
          <Stepper
            label="Startpunkt"
            value={state.start}
            min={MIN_START}
            max={MAX_START}
            onChange={(start) => setState((s) => ({ ...s, start }))}
          />
          <Stepper
            label="Bevægelse"
            value={state.delta}
            min={MIN_DELTA}
            max={MAX_DELTA}
            format={(v) => (v > 0 ? `+${v}` : `${v}`)}
            onChange={(delta) => setState((s) => ({ ...s, delta: delta === 0 ? (s.delta > 0 ? -1 : 1) : delta }))}
          />
        </div>
      ) : (
        <div className="flex flex-wrap gap-6">
          <Stepper label="Tal A" value={state.compareA} min={MIN_COMPARE} max={MAX_COMPARE} onChange={(compareA) => setState((s) => ({ ...s, compareA }))} />
          <Stepper label="Tal B" value={state.compareB} min={MIN_COMPARE} max={MAX_COMPARE} onChange={(compareB) => setState((s) => ({ ...s, compareB }))} />
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
        <NumberLineDiagram params={diagramParams} revealMovement />
      </div>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{numberLineExploreActivity.explainDa(state, model)}</p>

      {exploredMovement && exploredCompare && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {numberLineExploreActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}

      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
        Nu skal du selv finde landingspunkter og sammenligne tal — uden at kunne se tallinjen regne for dig først.
      </p>
    </div>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  format?: (value: number) => string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-400 uppercase">{label}</span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" aria-label={`Formindsk ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
          <Minus size={15} />
        </Button>
        <span className="w-12 text-center text-lg font-semibold text-neutral-900 dark:text-white">{format ? format(value) : value}</span>
        <Button variant="secondary" aria-label={`Forøg ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          <Plus size={15} />
        </Button>
      </div>
    </div>
  );
}
