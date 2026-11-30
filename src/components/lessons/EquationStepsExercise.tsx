"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useRef, useState } from "react";
import { CheckCircle2, ArrowRightCircle, AlertTriangle, XCircle, HelpCircle, ListChecks } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { submitInteractiveExercise } from "@/lib/lessons/content-block-actions";
import type { ClientInteractiveExerciseContent } from "@/lib/lessons/content-blocks";
import type { GradedResult } from "@/components/lessons/GradedBlockSteps";
import type { ValidationResult } from "@/lib/validation/linear-equations";

// Danish decimal convention — a class-wide (static) setting, not per-instance
// (same guard/comment as MathWorkspace.tsx, the Practice system's own
// math-field component; harmless to set from both).
if (typeof window !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- required by TS's JSX intrinsic-element augmentation, no ES2015-module form exists
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

type Step = { stepNumber: number; latex: string; result: ValidationResult; detailDa: string };

const RESULT_LABELS: Record<ValidationResult, string> = {
  correct: "Rigtigt",
  valid_incomplete: "Gyldigt, men ikke færdigt endnu",
  arithmetic_slip: "Der ser ud til at være en regnefejl",
  invalid_transformation: "Denne omskrivning er ikke gyldig",
  uncertain: "Kunne ikke tolkes — prøv at skrive det med et lighedstegn",
};

const RESULT_COLOR: Record<ValidationResult, string> = {
  correct: "text-emerald-600 dark:text-emerald-400",
  valid_incomplete: "text-blue-600 dark:text-blue-400",
  arithmetic_slip: "text-amber-600 dark:text-amber-400",
  invalid_transformation: "text-red-600 dark:text-red-400",
  uncertain: "text-neutral-500",
};

const RESULT_ICON: Record<ValidationResult, typeof CheckCircle2> = {
  correct: CheckCircle2,
  valid_incomplete: ArrowRightCircle,
  arithmetic_slip: AlertTriangle,
  invalid_transformation: XCircle,
  uncertain: HelpCircle,
};

// Solves a linear equation by writing each transformation as its own line —
// reuses the Practice system's own validateLinearEquationStep (via
// content-block-actions.ts's submitInteractiveExercise) rather than a
// lesson-local reimplementation. Every line is graded independently against
// the equation's true solution, not against the previous line, so there's
// no "which step am I on" state to keep in sync with the server — only the
// transcript shown to the student is local.
export function EquationStepsExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Extract<ClientInteractiveExerciseContent, { kind: "equation_steps" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const fieldRef = useRef<MathfieldElement>(null);
  const [steps, setSteps] = useState<Step[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const isComplete = steps.some((s) => s.result === "correct");

  async function handleCheckStep() {
    const latex = fieldRef.current?.getValue("latex")?.trim() ?? "";
    if (!latex) return;
    setIsChecking(true);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "equation_steps", stepLatex: latex, hintUsed });
      if (res.kind !== "equation_steps") return;
      setSteps((prev) => [...prev, { stepNumber: prev.length + 1, latex, result: res.result, detailDa: res.detailDa }]);
      if (res.isComplete) {
        onGraded({ correctCount: 1, totalCount: 1 });
        if (res.explanationDa) setExplanationDa(res.explanationDa);
      } else {
        fieldRef.current?.setValue("");
        fieldRef.current?.focus();
      }
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Løs ligningen, trin for trin" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>
      <p className="font-mono text-lg text-neutral-700 dark:text-neutral-300">{content.startEquationLatex}</p>

      {steps.length > 0 && (
        <ol className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-3 text-sm dark:border-neutral-800">
          {steps.map((s) => {
            const Icon = RESULT_ICON[s.result];
            return (
              <li key={s.stepNumber} className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <Icon size={15} className={`shrink-0 ${RESULT_COLOR[s.result]}`} />
                  <span className="font-mono">{s.latex}</span>
                  <span className={`text-xs ${RESULT_COLOR[s.result]}`}>{RESULT_LABELS[s.result]}</span>
                </div>
                <span className="pl-[23px] text-xs text-neutral-500">{s.detailDa}</span>
              </li>
            );
          })}
        </ol>
      )}

      {isComplete ? (
        explanationDa && <FeedbackLine isCorrect text={explanationDa} />
      ) : (
        <>
          <math-field
            ref={fieldRef}
            // MathLive upgrades this custom element client-side only,
            // setting contenteditable/tabindex itself post-hydration — an
            // unavoidable, known-safe SSR/client attribute mismatch (same
            // as MathWorkspace.tsx).
            suppressHydrationWarning
            className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-xl transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
          <HintBlock hints={[content.hintDa]} onShow={() => setHintUsed(true)} />
          <Button onClick={handleCheckStep} disabled={isChecking} isLoading={isChecking} className="self-start">
            <ListChecks size={15} /> Tjek trin
          </Button>
        </>
      )}
    </div>
  );
}
