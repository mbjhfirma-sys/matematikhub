"use client";

import { useState } from "react";
import { Minus, Plus, ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { FractionBarDiagram } from "@/components/lessons/FractionBarDiagram";
import { fractionEquivalenceActivity, BASE_FRACTIONS, MIN_MULTIPLIER, MAX_MULTIPLIER } from "@/lib/teaching/activities/fraction-equivalence";

/**
 * Renders `fractionEquivalenceActivity` — reuses `FractionBarDiagram`
 * unchanged (the same component `GeneratedFractionExercise.tsx` already
 * uses for assessment), side by side for the base fraction and its
 * extended equivalent, so the student sees both bars shade the identical
 * proportion even though they're split into a different number of
 * pieces — the manuscript's own point, not a decorative illustration.
 */
export function FractionEquivalenceExplorer() {
  const [state, setState] = useState(fractionEquivalenceActivity.initialState);
  const [triedSecondBase, setTriedSecondBase] = useState(false);
  const model = fractionEquivalenceActivity.computeModel(state);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Prøv selv: forlæng en brøk, og se at den stadig farver lige så meget af figuren.
      </p>

      <div className="flex flex-wrap items-end gap-6">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-medium text-neutral-400 uppercase">Grundbrøk</span>
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              aria-label="Forrige grundbrøk"
              disabled={state.baseIndex <= 0}
              onClick={() => {
                setTriedSecondBase(true);
                setState((s) => ({ ...s, baseIndex: Math.max(0, s.baseIndex - 1) }));
              }}
            >
              <ChevronLeft size={15} />
            </Button>
            <span className="w-14 text-center text-lg font-semibold text-neutral-900 dark:text-white">
              {model.base.n}/{model.base.d}
            </span>
            <Button
              variant="secondary"
              aria-label="Næste grundbrøk"
              disabled={state.baseIndex >= BASE_FRACTIONS.length - 1}
              onClick={() => {
                setTriedSecondBase(true);
                setState((s) => ({ ...s, baseIndex: Math.min(BASE_FRACTIONS.length - 1, s.baseIndex + 1) }));
              }}
            >
              <ChevronRight size={15} />
            </Button>
          </div>
        </div>

        <Stepper
          label="Forlæng med"
          value={state.multiplier}
          min={MIN_MULTIPLIER}
          max={MAX_MULTIPLIER}
          onChange={(multiplier) => setState((s) => ({ ...s, multiplier }))}
        />
      </div>

      <div className="flex flex-wrap items-center justify-center gap-6 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <FractionBarDiagram denominator={model.base.d} shaded={model.base.n} label={`${model.base.n}/${model.base.d}`} />
        <span className="text-xl text-neutral-400">=</span>
        <FractionBarDiagram denominator={model.extendedDenominator} shaded={model.extendedNumerator} label={`${model.extendedNumerator}/${model.extendedDenominator}`} />
      </div>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{fractionEquivalenceActivity.explainDa(state, model)}</p>

      {triedSecondBase && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {fractionEquivalenceActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}

      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
        Nu skal du selv forkorte og forlænge brøker — uden at kunne se figuren først.
      </p>
    </div>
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
