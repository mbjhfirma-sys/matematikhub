"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useRef, useState } from "react";

// Danish decimal convention — a class-wide (static) setting, not per-instance.
if (typeof window !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- required by TS's JSX intrinsic-element augmentation, no ES2015-module form exists
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<
        React.HTMLAttributes<MathfieldElement>,
        MathfieldElement
      >;
    }
  }
}

export type ValidationResult =
  | "correct"
  | "valid_incomplete"
  | "arithmetic_slip"
  | "invalid_transformation"
  | "uncertain";

type StepFeedback = {
  stepNumber: number;
  latex: string;
  validationResult: ValidationResult;
};

const FEEDBACK_LABELS: Record<ValidationResult, string> = {
  correct: "Rigtigt",
  valid_incomplete: "Gyldigt, men ikke færdigt endnu",
  arithmetic_slip: "Der ser ud til at være en regnefejl",
  invalid_transformation: "Denne omskrivning er ikke gyldig",
  uncertain: "Kunne ikke tolkes — prøv at skrive det på en anden måde",
};

const FEEDBACK_COLOR: Record<ValidationResult, string> = {
  correct: "text-green-600 dark:text-green-400",
  valid_incomplete: "text-blue-600 dark:text-blue-400",
  arithmetic_slip: "text-amber-600 dark:text-amber-400",
  invalid_transformation: "text-red-600 dark:text-red-400",
  uncertain: "text-neutral-500",
};

export function MathWorkspace({
  mode,
  onCheckStep,
  onSubmit,
}: {
  mode: "practise" | "demonstrate";
  onCheckStep: (
    latex: string,
    stepNumber: number,
  ) => Promise<{ validationResult: ValidationResult }>;
  onSubmit: (latex: string, stepNumber: number) => Promise<void>;
}) {
  const fieldRef = useRef<MathfieldElement>(null);
  const [steps, setSteps] = useState<StepFeedback[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function currentLatex(): string {
    return fieldRef.current?.getValue("latex")?.trim() ?? "";
  }

  async function handleCheckStep() {
    const latex = currentLatex();
    if (!latex) return;
    setIsChecking(true);
    const stepNumber = steps.length + 1;
    const { validationResult } = await onCheckStep(latex, stepNumber);
    setSteps((prev) => [...prev, { stepNumber, latex, validationResult }]);
    setIsChecking(false);
  }

  function handleAddStep() {
    fieldRef.current?.setValue("");
    fieldRef.current?.focus();
  }

  async function handleSubmit() {
    const latex = currentLatex();
    if (!latex) return;
    setIsSubmitting(true);
    const stepNumber = steps.length + 1;
    await onSubmit(latex, stepNumber);
    setIsSubmitting(false);
  }

  return (
    <div className="flex flex-col gap-3">
      {mode === "practise" && steps.length > 0 && (
        <ol className="flex flex-col gap-1 text-sm">
          {steps.map((s) => (
            <li key={s.stepNumber} className="flex items-baseline gap-2">
              <span className="font-mono">{s.latex}</span>
              <span className={FEEDBACK_COLOR[s.validationResult]}>
                {FEEDBACK_LABELS[s.validationResult]}
              </span>
            </li>
          ))}
        </ol>
      )}

      <math-field
        ref={fieldRef}
        style={{
          fontSize: "1.25rem",
          border: "1px solid var(--workspace-border, #d4d4d4)",
          borderRadius: "0.375rem",
          padding: "0.5rem 0.75rem",
          width: "100%",
        }}
      />

      <div className="flex flex-wrap gap-2">
        {mode === "practise" && (
          <>
            <button
              type="button"
              onClick={handleCheckStep}
              disabled={isChecking}
              className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium disabled:opacity-50 dark:border-neutral-700"
            >
              {isChecking ? "Tjekker…" : "Tjek trin"}
            </button>
            <button
              type="button"
              onClick={handleAddStep}
              className="rounded-md border border-neutral-300 px-4 py-2 text-sm font-medium dark:border-neutral-700"
            >
              Tilføj trin
            </button>
          </>
        )}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="rounded-md bg-neutral-900 px-4 py-2 text-sm font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          {isSubmitting ? "Afleverer…" : "Aflever"}
        </button>
      </div>
    </div>
  );
}
