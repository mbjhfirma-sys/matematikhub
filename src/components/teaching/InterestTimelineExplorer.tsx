"use client";

import { useState } from "react";
import { Minus, Plus, ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useStepPlayback, PLAYBACK_SPEEDS } from "@/lib/hooks/useStepPlayback";
import { formatNumberDa } from "@/lib/math/format-da";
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
 *
 * Genuine temporal animation (master prompt §24: Play/Pause/Reset/Step
 * forward/Step backward/Adjustable speed/Keyboard controls/Reduced-motion
 * preferences) — previously documented in this activity's own
 * `animationBehaviorDa` as explicitly deferred ("uden overgangsanimation
 * i denne version"). Years are revealed one at a time against a FIXED
 * y-axis scale (computed from the full series, not just what's revealed
 * so far), so bars never rescale as the build-up plays — only new bars
 * appear. Adjusting a stepper (start capital / rate / years) always
 * snaps back to showing the full result immediately, preserving this
 * component's original, non-animated behavior for anyone who never
 * touches the new playback controls.
 */
export function InterestTimelineExplorer() {
  const [state, setState] = useState(interestTimelineActivity.initialState);
  const [exploredRate, setExploredRate] = useState(false);
  const model = interestTimelineActivity.computeModel(state);

  const {
    prefersReducedMotion,
    revealedStep: revealedYear,
    isPlaying,
    speedIndex,
    setSpeedIndex,
    handleTogglePlay,
    handleStep,
    handleReset,
  } = useStepPlayback(model.years, state);

  const maxValue = Math.max(...model.compoundSeries, ...model.simpleSeries);
  const maxBarHeight = 130;

  return (
    <div
      className="flex flex-col gap-4"
      tabIndex={0}
      role="group"
      aria-label="Rentes rente-animation, styret med piletaster eller knapperne nedenfor"
      onKeyDown={(e) => {
        // Only act when the GROUP WRAPPER itself has focus — not when a
        // descendant button does. Without this guard, pressing Space to
        // activate a focused button (e.g. Reset) also bubbled up here,
        // where `preventDefault()` on Space suppressed the button's own
        // native space-triggered click entirely — a confirmed, real
        // interference, not a hypothetical one.
        if (e.target !== e.currentTarget) return;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          handleStep(1);
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          handleStep(-1);
        } else if (e.key === " ") {
          e.preventDefault();
          handleTogglePlay();
        }
      }}
    >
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

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
        {prefersReducedMotion ? (
          <p className="text-xs text-neutral-500 dark:text-neutral-400">
            Automatisk afspilning er slået fra, fordi dit system har bedt om reduceret bevægelse. Brug pilene for at gå år for år.
          </p>
        ) : (
          <>
            <Button variant="secondary" aria-label={isPlaying ? "Pause opbygningen" : "Afspil opbygningen år for år"} onClick={handleTogglePlay}>
              {isPlaying ? <Pause size={15} /> : <Play size={15} />}
              {isPlaying ? "Pause" : "Afspil"}
            </Button>
            <div className="flex items-center gap-1" role="group" aria-label="Afspilningshastighed">
              {PLAYBACK_SPEEDS.map((speed, i) => (
                <button
                  key={speed.label}
                  type="button"
                  aria-pressed={speedIndex === i}
                  onClick={() => setSpeedIndex(i)}
                  className={`rounded-lg px-2 py-1 text-xs transition-colors ${
                    speedIndex === i
                      ? "bg-brand-400 text-white dark:bg-brand-500"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700"
                  }`}
                >
                  {speed.label}
                </button>
              ))}
            </div>
          </>
        )}
        <Button variant="secondary" aria-label="Et år tilbage" disabled={revealedYear <= 0} onClick={() => handleStep(-1)}>
          <ChevronLeft size={15} />
        </Button>
        <Button variant="secondary" aria-label="Et år frem" disabled={revealedYear >= model.years} onClick={() => handleStep(1)}>
          <ChevronRight size={15} />
        </Button>
        <Button variant="secondary" aria-label="Nulstil opbygningen" onClick={handleReset}>
          <RotateCcw size={15} />
        </Button>
        <span className="text-sm text-neutral-500 dark:text-neutral-400">
          År {revealedYear} af {model.years}
        </span>
      </div>

      <div className="flex items-end justify-center gap-3 overflow-x-auto rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        {model.compoundSeries.slice(0, revealedYear + 1).map((compoundValue, year) => {
          const simpleValue = model.simpleSeries[year];
          return (
            <div key={year} className="flex flex-col items-center gap-1">
              <div className="flex items-end gap-1" style={{ height: maxBarHeight }}>
                <div className="w-4 bg-neutral-300 dark:bg-neutral-700" style={{ height: Math.max(2, (simpleValue / maxValue) * maxBarHeight) }} title={`Simpel: ${formatNumberDa(simpleValue)} kr.`} />
                <div className="w-4 bg-brand-400/80 dark:bg-brand-500/70" style={{ height: Math.max(2, (compoundValue / maxValue) * maxBarHeight) }} title={`Sammensat: ${formatNumberDa(compoundValue)} kr.`} />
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
