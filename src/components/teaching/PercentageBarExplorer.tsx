"use client";

import { useState } from "react";
import { Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { percentageBarActivity, BASE_AMOUNT_PRESETS, PERCENT_STEP, MIN_PERCENT, MAX_PERCENT } from "@/lib/teaching/activities/percentage-bar";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * Renders `percentageBarActivity` — a 10x10 grid (always exactly 100
 * equal fields, matching HF-MAT-C-07-01's own canonical visual for
 * "procent betyder hundrededele") where the number of shaded fields IS
 * the percent value, directly readable without computation. The current
 * helhed (kr.-beløb) and the resulting beløb are shown as plain text
 * alongside, never only through the grid itself.
 */
export function PercentageBarExplorer() {
  const [state, setState] = useState(percentageBarActivity.initialState);
  const [exploredPercent, setExploredPercent] = useState(false);
  const [exploredPreset, setExploredPreset] = useState(false);
  const model = percentageBarActivity.computeModel(state);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">Prøv selv: skift procentdelen, og se hvor mange felter af de 100 der bliver markeret.</p>

      <div className="flex flex-wrap items-end gap-6">
        <Stepper
          label="Procent"
          value={state.percent}
          min={MIN_PERCENT}
          max={MAX_PERCENT}
          step={PERCENT_STEP}
          format={(v) => `${v} %`}
          onChange={(percent) => {
            setExploredPercent(true);
            setState((s) => ({ ...s, percent }));
          }}
        />
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-neutral-400 uppercase">Helhed</span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              aria-label="Forrige helhed"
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
              aria-label="Næste helhed"
              disabled={state.presetIndex >= BASE_AMOUNT_PRESETS.length - 1}
              onClick={() => {
                setExploredPreset(true);
                setState((s) => ({ ...s, presetIndex: Math.min(BASE_AMOUNT_PRESETS.length - 1, s.presetIndex + 1) }));
              }}
            >
              <ChevronRight size={15} />
            </Button>
          </div>
        </div>
      </div>

      <PercentGrid shaded={model.percent} />

      <p className="text-center text-sm text-neutral-600 dark:text-neutral-400">
        {model.percent} felter markeret af 100 — {model.percent} % af {model.baseAmount} kr. = <span className="font-semibold text-neutral-900 dark:text-white">{formatNumberDa(model.amount)} kr.</span>
      </p>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{percentageBarActivity.explainDa(state, model)}</p>

      {exploredPercent && exploredPreset && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {percentageBarActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}

      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">Nu skal du selv beregne procentdele — uden at kunne se gitteret først.</p>
    </div>
  );
}

/** Exported for reuse by the misconception-remediation illustration
 * (`remediation-illustrations.tsx`), which needs the exact same 10x10
 * grid rendering but fed real generated-exercise numbers instead of this
 * explorer's own interactive state. */
export function PercentGrid({ shaded }: { shaded: number }) {
  const size = 18;
  const gap = 1;
  const cols = 10;
  const rows = 10;
  const total = cols * (size + gap) - gap;
  return (
    <svg
      viewBox={`0 0 ${total} ${total}`}
      role="img"
      aria-label={`${shaded} af 100 felter markeret`}
      className="mx-auto h-auto"
      style={{ width: Math.min(total, 220) }}
    >
      {Array.from({ length: rows * cols }, (_, i) => {
        const row = Math.floor(i / cols);
        const col = i % cols;
        return (
          <rect
            key={i}
            x={col * (size + gap)}
            y={row * (size + gap)}
            width={size}
            height={size}
            className={i < shaded ? "fill-brand-400/70 dark:fill-brand-500/60" : "fill-transparent"}
            stroke="currentColor"
            strokeWidth={0.5}
            strokeOpacity={0.35}
          />
        );
      })}
    </svg>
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
