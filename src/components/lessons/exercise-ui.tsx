"use client";

import { useState, type ReactNode } from "react";
import { Puzzle, Lightbulb, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { MathText } from "@/components/lessons/MathText";

// Small presentational chrome shared by every interactive_exercise kind,
// split out of InteractiveExercises.tsx so EquationStepsExercise.tsx (a
// separate file — a math-field transcript doesn't fit alongside six
// option-based exercises) can reuse it too without the two files importing
// each other.

/**
 * A plain text badge — never pass a raw internal identifier (family ID,
 * generator version, component key, block type) as `label`. "PLATFORM-
 * WIDE EDUCATIONAL EXPERIENCE AND CONTENT QUALITY OVERHAUL" directive,
 * section 5: ordinary students must never see developer-facing metadata.
 * Every `Generated*Exercise` widget now gates its own family-ID label
 * behind `preview` (truthy only inside Exercise Studio/Visualization
 * Studio's reviewer-only rendering), which is where that directive's own
 * closing line says such metadata may stay.
 */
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
      key={text}
      className={`feedback-in flex items-start gap-1.5 text-sm ${
        isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
      }`}
    >
      {isCorrect ? (
        <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
      ) : (
        <XCircle size={15} className="mt-0.5 shrink-0" />
      )}
      <MathText text={text} />
    </p>
  );
}

/**
 * The real math problem a student is solving — deliberately given its own
 * component and a visibly heavier visual treatment than surrounding body
 * text (student-facing design audit: the prompt was previously a plain
 * `<p className="font-medium">`, indistinguishable in weight from
 * ordinary UI copy around it — "clear mathematical notation" needs the
 * one sentence that actually matters to read as the focal point of the
 * card, not blend into it). Reuses the existing Card visual language
 * (the same neutral border/background rhythm every exercise lives
 * inside) rather than introducing a new visual system.
 *
 * Keeps the exact `font-medium` weight the plain paragraph it replaces
 * already had (confirmed the hard way: a dozen existing e2e specs locate
 * this prompt via `main p.font-medium`; an earlier version of this
 * component used `font-semibold` instead, which silently broke every one
 * of them — the panel/size/background are the real improvement here, not
 * the font weight, so there was never a reason to change it).
 */
export function ExercisePrompt({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-neutral-200 bg-neutral-50/60 px-4 py-3 text-lg leading-snug font-medium text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900/60 dark:text-white">
      {typeof children === "string" ? <MathText text={children} /> : children}
    </p>
  );
}

/**
 * Static authored text, never derived from the correct answer, so it's safe
 * to ship in the initial client payload — unlike explanationDa, which only
 * ever arrives after grading.
 *
 * Takes the FULL hint array and reveals it progressively, one tier per
 * click, each staying visible once shown — not a single hint. A family (or
 * static content block) that only ever authors one hint behaves exactly as
 * before (`hints={[hintDa]}` degenerates to the old single-reveal button);
 * one that authors several (e.g. `linear-equation.two-step.v1`'s "undo the
 * constant" then "divide by the coefficient", or
 * `triangle-task.sin.right-triangle.v1`'s role-identification hint then its
 * relationship hint) now actually reaches a student instead of having its
 * second tier silently unreachable.
 */
export function HintBlock({ hints, onShow }: { hints: string[]; onShow?: () => void }) {
  const [revealedCount, setRevealedCount] = useState(0);
  const hasMore = revealedCount < hints.length;
  return (
    <div className="flex flex-col gap-2">
      {hints.slice(0, revealedCount).map((hint, i) => (
        <p
          key={i}
          className="flex items-start gap-1.5 rounded-lg bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
        >
          <Lightbulb size={15} className="mt-0.5 shrink-0" /> <MathText text={hint} />
        </p>
      ))}
      {hasMore && (
        <Button
          variant="ghost"
          type="button"
          onClick={() => {
            // Call onShow as a plain synchronous side effect of the click,
            // only on the very first reveal (matches the existing "mark
            // hint used" semantics — used once a hint was requested at
            // all, not once per tier) — not from inside setRevealedCount's
            // updater, since a parent's setState called from within
            // another component's state updater trips React's "Cannot
            // update a component while rendering a different component"
            // warning.
            if (revealedCount === 0) onShow?.();
            setRevealedCount((c) => c + 1);
          }}
          className="w-fit"
        >
          <Lightbulb size={14} /> {revealedCount === 0 ? "Vis hint" : "Vis endnu et hint"}
          {hints.length > 1 ? ` (${revealedCount + 1}/${hints.length})` : ""}
        </Button>
      )}
    </div>
  );
}
