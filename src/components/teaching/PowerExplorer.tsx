"use client";

import { useState } from "react";
import { Minus, Plus, ChevronLeft, ChevronRight, Play, Pause, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useStepPlayback, PLAYBACK_SPEEDS } from "@/lib/hooks/useStepPlayback";
import { powerExploreActivity, MIN_BASE, MAX_BASE, MIN_EXPONENT, MAX_EXPONENT } from "@/lib/teaching/activities/power-explore";

/**
 * Renders `powerExploreActivity` (registered in `teaching/activities/`) —
 * the mathematical model, explanation and discovery questions all live
 * in that pure definition, not here; this component is purely the
 * interaction/representation layer, matching the same split
 * `GeneratedFractionExercise.tsx` already keeps from its own family.
 *
 * Deliberately stateful only in this component's own local React state —
 * (base, exponent) here have NO connection whatsoever to the separate,
 * independently-seeded assessment instance the next step in the lesson
 * generates. That is what makes "do not accidentally reveal assessment
 * answers through teaching visualizations" true by construction: there is
 * no shared state to leak, the same way Exercise Studio's preview mode is
 * safe by never touching real student data rather than by a check that
 * could be wrong.
 *
 * Genuine temporal animation (master prompt §24), the second activity to
 * get it after `InterestTimelineExplorer` and the first real consumer of
 * the extracted `useStepPlayback` hook: the repeated multiplication is
 * revealed one factor at a time, directly illustrating the activity's own
 * learning objective ("en potens er gentagen multiplikation") rather than
 * only showing the final product.
 */
export function PowerExplorer() {
  const [state, setState] = useState(powerExploreActivity.initialState);
  const [exploredBase, setExploredBase] = useState(false);
  const [exploredExponent, setExploredExponent] = useState(false);
  const model = powerExploreActivity.computeModel(state);

  const {
    prefersReducedMotion,
    revealedStep,
    isPlaying,
    speedIndex,
    setSpeedIndex,
    handleTogglePlay,
    handleStep,
    handleReset,
  } = useStepPlayback(state.exponent, state);

  const stepExpansion = revealedStep === 0 ? "1" : Array.from({ length: revealedStep }, () => state.base).join(" · ");

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Prøv selv: skift grundtal og eksponent, og se hvad potensen egentlig betyder.
      </p>

      <div className="flex flex-wrap gap-6">
        <Stepper
          label="Grundtal"
          value={state.base}
          min={MIN_BASE}
          max={MAX_BASE}
          onChange={(base) => {
            setExploredBase(true);
            setState((s) => ({ ...s, base }));
          }}
        />
        <Stepper
          label="Eksponent"
          value={state.exponent}
          min={MIN_EXPONENT}
          max={MAX_EXPONENT}
          onChange={(exponent) => {
            setExploredExponent(true);
            setState((s) => ({ ...s, exponent }));
          }}
        />
      </div>

      <div
        className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800"
        tabIndex={0}
        role="group"
        aria-label="Potens-animation, styret med piletaster eller knapperne nedenfor"
        onKeyDown={(e) => {
          // Only act when the GROUP WRAPPER itself has focus, never when
          // a descendant button does — otherwise Space to activate a
          // focused button (e.g. Reset) would also be swallowed here.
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
        <p className="text-center font-mono text-2xl text-neutral-900 dark:text-white">
          {stepExpansion} = {model.runningProducts[revealedStep]}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {prefersReducedMotion ? (
            <p className="text-xs text-neutral-500 dark:text-neutral-400">
              Automatisk afspilning er slået fra, fordi dit system har bedt om reduceret bevægelse. Brug pilene for at gå trin for trin.
            </p>
          ) : (
            <>
              <Button variant="secondary" aria-label={isPlaying ? "Pause opbygningen" : "Afspil den gentagne multiplikation"} onClick={handleTogglePlay}>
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
          <Button variant="secondary" aria-label="Et faktor tilbage" disabled={revealedStep <= 0} onClick={() => handleStep(-1)}>
            <ChevronLeft size={15} />
          </Button>
          <Button variant="secondary" aria-label="Et faktor frem" disabled={revealedStep >= state.exponent} onClick={() => handleStep(1)}>
            <ChevronRight size={15} />
          </Button>
          <Button variant="secondary" aria-label="Nulstil opbygningen" onClick={handleReset}>
            <RotateCcw size={15} />
          </Button>
          <span className="text-sm text-neutral-500 dark:text-neutral-400">
            Trin {revealedStep} af {state.exponent}
          </span>
        </div>
      </div>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{powerExploreActivity.explainDa(state, model)}</p>

      {exploredBase && exploredExponent && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {powerExploreActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}

      {/* Shown unconditionally, regardless of what the student explored —
       * reaching this point has no bearing on whether they can
       * independently demonstrate the skill, so nothing here is gated on
       * any interaction above. */}
      <TransitionNote />
    </div>
  );
}

function TransitionNote() {
  return (
    <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
      Nu skal du selv udregne nogle potenser — uden at kunne se udregningen først.
    </p>
  );
}

function Stepper({ label, value, min, max, onChange }: { label: string; value: number; min: number; max: number; onChange: (next: number) => void }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-xs font-medium text-neutral-400 uppercase">{label}</span>
      <div className="flex items-center gap-2">
        <Button variant="secondary" aria-label={`Formindsk ${label.toLowerCase()}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))}>
          <Minus size={15} />
        </Button>
        <span className="w-8 text-center text-lg font-semibold text-neutral-900 dark:text-white">{value}</span>
        <Button variant="secondary" aria-label={`Forøg ${label.toLowerCase()}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))}>
          <Plus size={15} />
        </Button>
      </div>
    </div>
  );
}
