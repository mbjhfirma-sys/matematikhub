"use client";

import { useState } from "react";
import { Puzzle, Lightbulb, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";

// Small presentational chrome shared by every interactive_exercise kind,
// split out of InteractiveExercises.tsx so EquationStepsExercise.tsx (a
// separate file — a math-field transcript doesn't fit alongside six
// option-based exercises) can reuse it too without the two files importing
// each other.

export function ExerciseLabel({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
      <Puzzle size={14} /> {label}
    </div>
  );
}

export function FeedbackLine({ isCorrect, text }: { isCorrect: boolean; text: string }) {
  return (
    <p
      className={`flex items-start gap-1.5 text-sm ${
        isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
      }`}
    >
      {isCorrect ? (
        <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
      ) : (
        <XCircle size={15} className="mt-0.5 shrink-0" />
      )}
      {text}
    </p>
  );
}

// Static authored text, never derived from the correct answer, so it's safe
// to ship in the initial client payload — unlike explanationDa, which only
// ever arrives after grading.
export function HintBlock({ hintDa, onShow }: { hintDa: string; onShow?: () => void }) {
  const [shown, setShown] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      {shown && (
        <p className="flex items-start gap-1.5 rounded-lg bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
          <Lightbulb size={15} className="mt-0.5 shrink-0" /> {hintDa}
        </p>
      )}
      <Button
        variant="ghost"
        type="button"
        onClick={() => {
          // Call onShow as a plain synchronous side effect of the click, not
          // from inside setShown's updater — a parent's setState (as
          // GeneratedEquationStepsExercise's onShow does) called from within
          // another component's state updater trips React's "Cannot update a
          // component while rendering a different component" warning.
          if (!shown) onShow?.();
          setShown((s) => !s);
        }}
        className="w-fit"
      >
        <Lightbulb size={14} /> {shown ? "Skjul hint" : "Vis hint"}
      </Button>
    </div>
  );
}
