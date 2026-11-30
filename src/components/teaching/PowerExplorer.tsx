"use client";

import { useState } from "react";
import { Minus, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { formatExpandedForm, type PowerMeaningParams } from "@/lib/exercise-generation/families/power-meaning";

const MIN_BASE = 2;
const MAX_BASE = 9;
const MIN_EXPONENT = 1;
const MAX_EXPONENT = 5;

/**
 * Teaching mode for HF-MAT-C-03-01 ("Hvad er en potens?") — the first
 * genuine "interactive_exploration" activity in this codebase (the
 * educational-quality audit's own finding that zero families were this
 * type until now). The student freely changes the base and exponent and
 * watches the repeated-multiplication expansion update live, using
 * `formatExpandedForm` — the SAME function `power-meaning.evaluate.v1`'s
 * worked solution uses, so the explanation taught here can never silently
 * disagree with the one the assessment step shows afterward.
 *
 * Deliberately stateful only in this component's own local React state —
 * (base, exponent) here have NO connection whatsoever to the separate,
 * independently-seeded assessment instance the next step in the lesson
 * generates. That is what makes "do not accidentally reveal assessment
 * answers through teaching visualizations" true by construction: there is
 * no shared state to leak, the same way Exercise Studio's preview mode is
 * safe by never touching real student data rather than by a check that
 * could be wrong.
 */
export function PowerExplorer() {
  const [base, setBase] = useState(3);
  const [exponent, setExponent] = useState(3);

  const params: PowerMeaningParams = { magnitude: base, exponent, sign: "positive" };
  const expansion = formatExpandedForm(params);
  const value = Math.pow(base, exponent);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Prøv selv: skift grundtal og eksponent, og se hvad potensen egentlig betyder.
      </p>

      <div className="flex flex-wrap gap-6">
        <Stepper label="Grundtal" value={base} min={MIN_BASE} max={MAX_BASE} onChange={setBase} />
        <Stepper label="Eksponent" value={exponent} min={MIN_EXPONENT} max={MAX_EXPONENT} onChange={setExponent} />
      </div>

      <div className="rounded-xl border border-neutral-200 p-4 text-center dark:border-neutral-800">
        <p className="font-mono text-2xl text-neutral-900 dark:text-white">
          {base}<sup>{exponent}</sup> = {expansion} = {value}
        </p>
      </div>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">
        {explainDa(base, exponent, value)}
      </p>

      {/* Shown unconditionally, regardless of what the student explored —
       * reaching this point has no bearing on whether they can
       * independently demonstrate the skill, so nothing here is gated on
       * any interaction above. */}
      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
        <ArrowRight size={14} /> Nu skal du selv udregne nogle potenser — uden at kunne se udregningen først.
      </p>
    </div>
  );
}

function explainDa(base: number, exponent: number, value: number): string {
  const gangeText = exponent === 1 ? "slet ikke ganget med sig selv — det er bare tallet selv" : `ganget med sig selv ${exponent} gange`;
  return (
    `Grundtallet ${base} fortæller dig, hvilket tal der bliver ganget med sig selv. Eksponenten ${exponent} fortæller dig, hvor mange gange. ` +
    `Her bliver ${base} ${gangeText}, og resultatet er ${value}. ` +
    `Prøv at ændre eksponenten med 1 og se, hvor meget hurtigere tallet vokser — det er grunden til, at potenser er så nyttige til at beskrive hurtig vækst.`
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
