"use client";

import { useState } from "react";
import { AlertTriangle, HelpCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { requestRemediationExplanation } from "@/lib/exercise-generation/ai-remediation";
import { REMEDIATION_ILLUSTRATIONS } from "@/components/lessons/remediation-illustrations";
import type { RemediationPayload } from "@/lib/exercise-generation/actions";

/**
 * The visible half of the intelligent feedback loop — shown once a
 * family's widget sees `remediation` on a wrong-submission result (second
 * consecutive wrong attempt onward). Shows the free, deterministic
 * misconception label and illustration immediately; the personalized AI
 * paragraph is a separate opt-in ("Få en personlig forklaring") so routine
 * wrong answers never trigger a paid call on their own.
 */
export function RemediationPanel({
  instanceId,
  remediation,
  params,
  studentValue,
}: {
  instanceId: string;
  remediation: RemediationPayload;
  params: unknown;
  studentValue: string;
}) {
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [requested, setRequested] = useState(false);

  const Illustration = remediation.illustrationKey ? REMEDIATION_ILLUSTRATIONS[remediation.illustrationKey] : undefined;

  async function handleRequestExplanation() {
    setIsLoading(true);
    setRequested(true);
    try {
      const res = await requestRemediationExplanation({
        instanceId,
        studentSubmission: studentValue,
        misconceptionLabel: remediation.misconceptionLabel,
        misconceptionConfidence: remediation.misconceptionConfidence,
      });
      setExplanationDa(res.explanationDa);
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

      {!requested && (
        <Button variant="secondary" type="button" onClick={handleRequestExplanation} className="w-fit">
          <Sparkles size={14} /> Få en personlig forklaring
        </Button>
      )}
      {isLoading && <p className="text-sm text-neutral-500 dark:text-neutral-400">Henter forklaring…</p>}
      {requested && !isLoading && (
        <p className="flex items-start gap-1.5 rounded-lg bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
          <HelpCircle size={15} className="mt-0.5 shrink-0" />
          {explanationDa ?? "Prøv at gennemgå metoden igen, og brug evt. hintet ovenfor."}
        </p>
      )}
    </div>
  );
}
