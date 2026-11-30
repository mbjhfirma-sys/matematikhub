"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useRef, useState } from "react";
import { CheckCircle2, ArrowRightCircle, AlertTriangle, XCircle, HelpCircle, Plus, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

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
  detailDa: string;
};

const FEEDBACK_LABELS: Record<ValidationResult, string> = {
  correct: "Rigtigt",
  valid_incomplete: "Gyldigt, men ikke færdigt endnu",
  arithmetic_slip: "Der ser ud til at være en regnefejl",
  invalid_transformation: "Denne omskrivning er ikke gyldig",
  uncertain: "Kunne ikke tolkes — prøv at skrive det på en anden måde",
};

const FEEDBACK_COLOR: Record<ValidationResult, string> = {
  correct: "text-emerald-600 dark:text-emerald-400",
  valid_incomplete: "text-blue-600 dark:text-blue-400",
  arithmetic_slip: "text-amber-600 dark:text-amber-400",
  invalid_transformation: "text-red-600 dark:text-red-400",
  uncertain: "text-neutral-500",
};

const FEEDBACK_ICON: Record<ValidationResult, React.ComponentType<{ size?: number; className?: string }>> = {
  correct: CheckCircle2,
  valid_incomplete: ArrowRightCircle,
  arithmetic_slip: AlertTriangle,
  invalid_transformation: XCircle,
  uncertain: HelpCircle,
};

export function MathWorkspace({
  mode,
  shownSolutionSteps,
  onCheckStep,
  onSubmit,
  onExplainStep,
}: {
  mode: "practise" | "demonstrate";
  // Read-only worked solution to display above the input, for error-correction
  // questions — the student edits the same field below to submit their fix.
  shownSolutionSteps?: string[];
  onCheckStep: (
    latex: string,
    stepNumber: number,
  ) => Promise<{ validationResult: ValidationResult; detailDa: string }>;
  onSubmit: (
    latex: string,
    stepNumber: number,
  ) => Promise<{ validationResult: ValidationResult; detailDa: string; canRetry: boolean }>;
  // Undefined when the AI explainer isn't configured — the button simply
  // doesn't render rather than existing and failing.
  onExplainStep?: (latex: string) => Promise<{ explanation: string | null }>;
}) {
  const fieldRef = useRef<MathfieldElement>(null);
  const [steps, setSteps] = useState<StepFeedback[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [explanations, setExplanations] = useState<Record<number, string>>({});
  const [explainingStep, setExplainingStep] = useState<number | null>(null);

  function currentLatex(): string {
    return fieldRef.current?.getValue("latex")?.trim() ?? "";
  }

  async function handleCheckStep() {
    const latex = currentLatex();
    if (!latex) return;
    setIsChecking(true);
    const stepNumber = steps.length + 1;
    const { validationResult, detailDa } = await onCheckStep(latex, stepNumber);
    setSteps((prev) => [...prev, { stepNumber, latex, validationResult, detailDa }]);
    setIsChecking(false);
  }

  function handleAddStep() {
    fieldRef.current?.setValue("");
    fieldRef.current?.focus();
  }

  async function handleExplainStep(step: StepFeedback) {
    if (!onExplainStep) return;
    setExplainingStep(step.stepNumber);
    try {
      const { explanation } = await onExplainStep(step.latex);
      if (explanation) {
        setExplanations((prev) => ({ ...prev, [step.stepNumber]: explanation }));
      }
    } finally {
      setExplainingStep(null);
    }
  }

  async function handleSubmit() {
    const latex = currentLatex();
    if (!latex) return;
    setIsSubmitting(true);
    const stepNumber = steps.length + 1;
    const { validationResult, detailDa } = await onSubmit(latex, stepNumber);
    // Wrong-with-canRetry (Mistake Clinic): log it in the transcript same as
    // a checkStep, but leave the field exactly as the student left it so
    // they can revise it directly rather than retyping from scratch.
    setSteps((prev) => [...prev, { stepNumber, latex, validationResult, detailDa }]);
    setIsSubmitting(false);
  }

  return (
    <div className="flex flex-col gap-3">
      {shownSolutionSteps && shownSolutionSteps.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900 dark:bg-amber-950">
          <p className="mb-2 flex items-center gap-1.5 font-medium text-amber-800 dark:text-amber-300">
            <AlertTriangle size={15} /> Et af trinene nedenfor indeholder en fejl. Find fejlen, og skriv det
            rigtige trin.
          </p>
          <ol className="flex flex-col gap-0.5 font-mono text-neutral-700 dark:text-neutral-300">
            {shownSolutionSteps.map((step, i) => (
              <li key={i}>{step}</li>
            ))}
          </ol>
        </div>
      )}

      {mode === "practise" && steps.length > 0 && (
        <ol className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-3 text-sm dark:border-neutral-800">
          {steps.map((s) => {
            const Icon = FEEDBACK_ICON[s.validationResult];
            return (
              <li key={s.stepNumber} className="flex flex-col gap-0.5">
                <div className="flex items-center gap-2">
                  <Icon size={15} className={`shrink-0 ${FEEDBACK_COLOR[s.validationResult]}`} />
                  <span className="font-mono">{s.latex}</span>
                  <span className={`text-xs ${FEEDBACK_COLOR[s.validationResult]}`}>
                    {FEEDBACK_LABELS[s.validationResult]}
                  </span>
                </div>
                <span className="pl-[23px] text-xs text-neutral-500">{s.detailDa}</span>
                {onExplainStep && s.validationResult !== "correct" && (
                  <div className="pl-[23px]">
                    {explanations[s.stepNumber] ? (
                      <p className="mt-1 flex items-start gap-1.5 rounded-lg bg-brand-50 p-2.5 text-xs text-neutral-700 dark:bg-brand-900/20 dark:text-neutral-300">
                        <Sparkles size={13} className="mt-0.5 shrink-0 text-brand-500" />
                        {explanations[s.stepNumber]}
                      </p>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleExplainStep(s)}
                        disabled={explainingStep === s.stepNumber}
                        className="mt-0.5 inline-flex items-center gap-1 text-xs font-medium text-brand-600 transition-colors hover:text-brand-700 disabled:opacity-50 dark:text-brand-300"
                      >
                        <Sparkles size={12} />
                        {explainingStep === s.stepNumber ? "Spørger…" : "Forklar hvorfor"}
                      </button>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}

      <math-field
        ref={fieldRef}
        // MathLive upgrades this custom element client-side only, setting
        // contenteditable/tabindex itself post-hydration — an unavoidable,
        // known-safe SSR/client attribute mismatch on this one node.
        suppressHydrationWarning
        className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-xl transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
      />

      <div className="flex flex-wrap gap-2">
        {mode === "practise" && (
          <>
            <Button variant="secondary" onClick={handleCheckStep} isLoading={isChecking}>
              <CheckCircle2 size={15} /> Tjek trin
            </Button>
            <Button variant="secondary" onClick={handleAddStep}>
              <Plus size={15} /> Tilføj trin
            </Button>
          </>
        )}
        <Button onClick={handleSubmit} isLoading={isSubmitting}>
          <Send size={15} /> Aflever
        </Button>
      </div>
    </div>
  );
}
