"use client";

import { useState } from "react";
import { Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  interestTimelineActivity,
  START_CAPITAL_PRESETS,
  MIN_PERCENT,
  MAX_PERCENT,
  MIN_YEARS,
  MAX_YEARS,
} from "@/lib/teaching/activities/interest-timeline";

/**
 * Renders `interestTimelineActivity` — a grouped bar per year, compound
 * (brand color) next to simple (neutral color), so the growing GAP
 * between the two series is directly visible, not something the student
 * has to compute from a table to notice.
 */
export function InterestTimelineExplorer() {
  const [state, setState] = useState(interestTimelineActivity.initialState);
  const [exploredRate, setExploredRate] = useState(false);
  const model = interestTimelineActivity.computeModel(state);

  const maxValue = Math.max(...model.compoundSeries, ...model.simpleSeries);
  const maxBarHeight = 130;

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Prøv selv: skift renten og antallet af år, og se hvordan afstanden mellem de to søjler (rentes rente vs. simpel rente) ændrer sig.
      </p>

      <div className="flex flex-wrap items-end gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-neutral-400 uppercase">Startkapital</span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              aria-label="Forrige startkapital"
              disabled={state.startPresetIndex <= 0}
              onClick={() => setState((s) => ({ ...s, startPresetIndex: Math.max(0, s.startPresetIndex - 1) }))}
            >
              <ChevronLeft size={15} />
            </Button>
            <span className="w-20 text-center text-lg font-semibold text-neutral-900 dark:text-white">{model.startCapital} kr.</span>
            <Button
              variant="secondary"
              aria-label="Næste startkapital"
              disabled={state.startPresetIndex >= START_CAPITAL_PRESETS.length - 1}
              onClick={() => setState((s) => ({ ...s, startPresetIndex: Math.min(START_CAPITAL_PRESETS.length - 1, s.startPresetIndex + 1) }))}
            >
              <ChevronRight size={15} />
            </Button>
          </div>
        </div>
        <Stepper
          label="Rente"
          value={state.percent}
          min={MIN_PERCENT}
          max={MAX_PERCENT}
          format={(v) => `${v} %`}
          onChange={(percent) => {
            setExploredRate(true);
            setState((s) => ({ ...s, percent }));
          }}
        />
        <Stepper label="Antal år" value={state.years} min={MIN_YEARS} max={MAX_YEARS} format={(v) => String(v)} onChange={(years) => setState((s) => ({ ...s, years }))} />
      </div>

      <div className="flex items-end justify-center gap-3 overflow-x-auto rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        {model.compoundSeries.map((compoundValue, year) => {
          const simpleValue = model.simpleSeries[year];
          return (
            <div key={year} className="flex flex-col items-center gap-1">
              <div className="flex items-end gap-1" style={{ height: maxBarHeight }}>
                <div className="w-4 bg-neutral-300 dark:bg-neutral-700" style={{ height: Math.max(2, (simpleValue / maxValue) * maxBarHeight) }} title={`Simpel: ${simpleValue} kr.`} />
                <div className="w-4 bg-brand-400/80 dark:bg-brand-500/70" style={{ height: Math.max(2, (compoundValue / maxValue) * maxBarHeight) }} title={`Sammensat: ${compoundValue} kr.`} />
              </div>
              <span className="text-[10px] text-neutral-500 dark:text-neutral-400">år {year}</span>
            </div>
          );
        })}
      </div>
      <p className="text-center text-xs text-neutral-500 dark:text-neutral-400">
        Grå søjle = simpel (ikke-sammensat) rente. Farvet søjle = sammensat rente (rentes rente).
      </p>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{interestTimelineActivity.explainDa(state, model)}</p>

      {exploredRate && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {interestTimelineActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}

      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">Nu skal du selv beregne kapitalens udvikling med kapitalfremskrivningsformlen.</p>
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
  format: (value: number) => string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-400 uppercase">{label}</span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" aria-label={`Formindsk ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
          <Minus size={15} />
        </Button>
        <span className="w-12 text-center text-lg font-semibold text-neutral-900 dark:text-white">{format(value)}</span>
        <Button variant="secondary" aria-label={`Forøg ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          <Plus size={15} />
        </Button>
      </div>
    </div>
  );
}
