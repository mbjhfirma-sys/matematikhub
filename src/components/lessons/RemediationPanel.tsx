"use client";

import { useState } from "react";
import { AlertTriangle, HelpCircle, Sparkles, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { requestRemediationExplanation } from "@/lib/exercise-generation/ai-remediation";
import { STRATEGY_LABEL_DA, type ExplanationStrategy } from "@/lib/exercise-generation/explanation-strategy";
import { REMEDIATION_ILLUSTRATIONS } from "@/components/lessons/remediation-illustrations";
import type { RemediationPayload } from "@/lib/exercise-generation/actions";

type ExplanationEntry = { text: string; strategy: ExplanationStrategy | null };

/**
 * The visible half of the intelligent feedback loop — shown once a
 * family's widget sees `remediation` on a wrong-submission result (second
 * consecutive wrong attempt onward). Shows the free, deterministic
 * misconception label and illustration immediately; the personalized AI
 * paragraph is a separate opt-in ("Få en personlig forklaring") so routine
 * wrong answers never trigger a paid call on their own.
 *
 * "Prøv en anden forklaring" (directive F item 1) lets a student ask
 * again if the first explanation didn't help — the server rotates to a
 * genuinely different teaching strategy each time, never re-paraphrasing
 * the same one, and every explanation received this session stays
 * visible rather than being replaced, so switching strategies is visibly
 * happening, not just a changing paragraph.
 */
export function RemediationPanel({
  instanceId,
  remediation,
  params,
  studentValue,
  onRequestPrerequisite,
}: {
  instanceId: string;
  remediation: RemediationPayload;
  params: unknown;
  studentValue: string;
  /** Directive F item 2 — present only when the parent widget knows how to
   * render a detour (currently only `GeneratedNumericExercise`); omitted
   * entirely means this widget doesn't support the detour yet, so the
   * offer button is never shown even if the server computed one. */
  onRequestPrerequisite?: () => void;
}) {
  const [history, setHistory] = useState<ExplanationEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const Illustration = remediation.illustrationKey ? REMEDIATION_ILLUSTRATIONS[remediation.illustrationKey] : undefined;

  async function handleRequestExplanation() {
    setIsLoading(true);
    try {
      const res = await requestRemediationExplanation({
        instanceId,
        studentSubmission: studentValue,
        misconceptionLabel: remediation.misconceptionLabel,
        misconceptionConfidence: remediation.misconceptionConfidence,
      });
      setHistory((prev) => [
        ...prev,
        { text: res.explanationDa ?? "Prøv at gennemgå metoden igen, og brug evt. hintet ovenfor.", strategy: res.strategy },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="flex items-start gap-1.5 text-sm text-neutral-700 dark:text-neutral-300">
        <AlertTriangle size={15} className="mt-0.5 shrink-0 text-amber-500" />
        {remediation.misconceptionConfidence === "specific"
          ? remediation.misconceptionLabel
          : `Det er endnu ikke sikkert hvorfor svaret er forkert — ${remediation.misconceptionLabel}`}
      </p>

      {Illustration && <Illustration params={params} studentValue={studentValue} />}

      {remediation.prerequisiteOffer && onRequestPrerequisite && (
        <Button variant="secondary" type="button" onClick={onRequestPrerequisite} className="w-fit">
          <GraduationCap size={14} /> Øv {remediation.prerequisiteOffer.lessonTitleDa} først
        </Button>
      )}

      {history.map((entry, i) => (
        <p key={i} className="flex items-start gap-1.5 rounded-lg bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
          <HelpCircle size={15} className="mt-0.5 shrink-0" />
          <span>
            {entry.strategy && i > 0 && (
              <span className="mr-1 text-xs font-semibold tracking-wide text-blue-500 uppercase dark:text-blue-400">
                {STRATEGY_LABEL_DA[entry.strategy]}:
              </span>
            )}
            {entry.text}
          </span>
        </p>
      ))}

      {isLoading && <p className="text-sm text-neutral-500 dark:text-neutral-400">Henter forklaring…</p>}
      {!isLoading && (
        <Button variant="secondary" type="button" onClick={handleRequestExplanation} className="w-fit">
          <Sparkles size={14} /> {history.length === 0 ? "Få en personlig forklaring" : "Prøv en anden forklaring"}
        </Button>
      )}
    </div>
  );
}
