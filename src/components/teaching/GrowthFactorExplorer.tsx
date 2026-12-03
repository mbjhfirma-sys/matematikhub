"use client";

import { useState } from "react";
import { Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { growthFactorExploreActivity, GROWTH_PRESETS, PERCENT_STEP, MIN_PERCENT_SIGNED, MAX_PERCENT_SIGNED } from "@/lib/teaching/activities/growth-factor-explore";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * Renders `growthFactorExploreActivity` — two bars (before/after), with
 * height proportional to value, so a growth (F>1) visibly makes the
 * second bar taller and a decline (F<1) visibly makes it shorter. The
 * exact factor and amounts are always shown as text too (never
 * color-only), per the activity's own accessibility commitment.
 */
export function GrowthFactorExplorer() {
  const [state, setState] = useState(growthFactorExploreActivity.initialState);
  const [exploredRate, setExploredRate] = useState(false);
  const [exploredPreset, setExploredPreset] = useState(false);
  const model = growthFactorExploreActivity.computeModel(state);

  const maxPossible = Math.max(...GROWTH_PRESETS) * (1 + MAX_PERCENT_SIGNED / 100);
  const maxBarHeight = 120;
  const beforeHeight = (model.baseAmount / maxPossible) * maxBarHeight;
  const afterHeight = (model.newAmount / maxPossible) * maxBarHeight;
  const trendWord = model.factor > 1 ? "vokset" : model.factor < 1 ? "faldet" : "uændret";

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">Prøv selv: skift den procentvise ændring, og se hvordan bjælken vokser eller falder.</p>

      <div className="flex flex-wrap items-end gap-6">
        <Stepper
          label="Ændring r"
          value={state.percentSigned}
          min={MIN_PERCENT_SIGNED}
          max={MAX_PERCENT_SIGNED}
          step={PERCENT_STEP}
          format={(v) => `${v > 0 ? "+" : ""}${v} %`}
          onChange={(percentSigned) => {
            setExploredRate(true);
            setState((s) => ({ ...s, percentSigned }));
          }}
        />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-neutral-400 uppercase">Begyndelsesværdi</span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              aria-label="Forrige begyndelsesværdi"
              disabled={state.presetIndex <= 0}
              onClick={() => {
                setExploredPreset(true);
                setState((s) => ({ ...s, presetIndex: Math.max(0, s.presetIndex - 1) }));
              }}
            >
              <ChevronLeft size={15} />
            </Button>
            <span className="w-20 text-center text-lg font-semibold text-neutral-900 dark:text-white">{model.baseAmount} kr.</span>
            <Button
              variant="secondary"
              aria-label="Næste begyndelsesværdi"
              disabled={state.presetIndex >= GROWTH_PRESETS.length - 1}
              onClick={() => {
                setExploredPreset(true);
                setState((s) => ({ ...s, presetIndex: Math.min(GROWTH_PRESETS.length - 1, s.presetIndex + 1) }));
              }}
            >
              <ChevronRight size={15} />
            </Button>
          </div>
        </div>
      </div>

      <div className="flex items-end justify-center gap-10 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-end" style={{ height: maxBarHeight }}>
            <div className="w-16 bg-neutral-300 dark:bg-neutral-700" style={{ height: Math.max(2, beforeHeight) }} />
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">Før: {model.baseAmount} kr.</span>
        </div>
        <div className="flex flex-col items-center gap-1">
          <div className="flex items-end" style={{ height: maxBarHeight }}>
            <div className="w-16 bg-brand-400/80 dark:bg-brand-500/70" style={{ height: Math.max(2, afterHeight) }} />
          </div>
          <span className="text-xs text-neutral-500 dark:text-neutral-400">
            Nu: {formatNumberDa(model.newAmount)} kr. ({trendWord})
          </span>
        </div>
      </div>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{growthFactorExploreActivity.explainDa(state, model)}</p>

      {exploredRate && exploredPreset && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {growthFactorExploreActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}

      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">Nu skal du selv beregne fremskrivningsfaktorer og slutværdier — uden at kunne se bjælkerne først.</p>
    </div>
  );
}

function Stepper({
  label,
  value,
  min,
  max,
  step,
  format,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  format: (value: number) => string;
  onChange: (next: number) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-400 uppercase">{label}</span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" aria-label={`Formindsk ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))}>
          <Minus size={15} />
        </Button>
        <span className="w-16 text-center text-lg font-semibold text-neutral-900 dark:text-white">{format(value)}</span>
        <Button variant="secondary" aria-label={`Forøg ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))}>
          <Plus size={15} />
        </Button>
      </div>
    </div>
  );
}
