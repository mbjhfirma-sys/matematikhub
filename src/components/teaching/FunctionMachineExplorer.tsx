"use client";

import { useState } from "react";
import { Minus, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { functionMachineExploreActivity } from "@/lib/teaching/activities/function-machine";

const A_MIN = -4;
const A_MAX = 4;
const B_MIN = -6;
const B_MAX = 6;
const X_MIN = -6;
const X_MAX = 6;

/**
 * Renders `functionMachineExploreActivity` — the manuscript's own
 * "maskine" framing drawn as a literal input -> rule -> output flow, with
 * every number (input, rule, intermediate step, output) shown as text,
 * never only a diagram position.
 */
export function FunctionMachineExplorer() {
  const [state, setState] = useState(functionMachineExploreActivity.initialState);
  const [exploredRule, setExploredRule] = useState(false);
  const [exploredInput, setExploredInput] = useState(false);
  const model = functionMachineExploreActivity.computeModel(state);
  const afterMultiply = state.a * state.inputX;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">Prøv selv: ændre maskinens regel og input, og se hvordan output altid følger af den samme regel.</p>

      <div className="flex flex-wrap items-end gap-6">
        <Stepper
          label="Gang med (a)"
          value={state.a}
          min={A_MIN}
          max={A_MAX}
          onChange={(a) => {
            setExploredRule(true);
            setState((s) => ({ ...s, a }));
          }}
        />
        <Stepper
          label="Læg til (b)"
          value={state.b}
          min={B_MIN}
          max={B_MAX}
          onChange={(b) => {
            setExploredRule(true);
            setState((s) => ({ ...s, b }));
          }}
        />
        <Stepper
          label="Input"
          value={state.inputX}
          min={X_MIN}
          max={X_MAX}
          onChange={(inputX) => {
            setExploredInput(true);
            setState((s) => ({ ...s, inputX }));
          }}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3 rounded-xl border border-neutral-200 p-4 text-center font-mono text-lg dark:border-neutral-800">
        <span className="rounded-lg bg-neutral-100 px-3 py-2 dark:bg-neutral-800">{state.inputX}</span>
        <ArrowRight size={18} className="text-neutral-400" />
        <span className="rounded-lg bg-brand-50 px-3 py-2 text-sm dark:bg-brand-950/40">·{state.a} = {afterMultiply}</span>
        <ArrowRight size={18} className="text-neutral-400" />
        <span className="rounded-lg bg-brand-50 px-3 py-2 text-sm dark:bg-brand-950/40">
          {state.b >= 0 ? "+" : "−"}{Math.abs(state.b)} = {model.outputY}
        </span>
        <ArrowRight size={18} className="text-neutral-400" />
        <span className="rounded-lg bg-emerald-100 px-3 py-2 font-semibold dark:bg-emerald-900/40">{model.outputY}</span>
      </div>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{functionMachineExploreActivity.explainDa(state, model)}</p>

      {exploredRule && exploredInput && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {functionMachineExploreActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}

      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">Nu skal du selv arbejde med funktionsnotation og funktionsværdier — uden maskinbilledet.</p>
    </div>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-400 uppercase">{label}</span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" aria-label={`Formindsk ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(value - 1)}>
          <Minus size={15} />
        </Button>
        <span className="w-10 text-center text-lg font-semibold text-neutral-900 dark:text-white">{value}</span>
        <Button variant="secondary" aria-label={`Forøg ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(value + 1)}>
          <Plus size={15} />
        </Button>
      </div>
    </div>
  );
}
