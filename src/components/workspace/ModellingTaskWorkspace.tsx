"use client";

import { useState } from "react";
import { Send, CheckCircle2, XCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { ValidationResult } from "./MathWorkspace";
import type { ModellingTaskConfig } from "@/lib/db/schema";
import type { ModellingFieldResults } from "@/lib/validation/modelling-task";

function FieldStatus({ visible, ok }: { visible: boolean; ok: boolean }) {
  if (!visible) return null;
  return ok ? (
    <CheckCircle2 size={15} className="shrink-0 text-emerald-600 dark:text-emerald-400" />
  ) : (
    <XCircle size={15} className="shrink-0 text-red-600 dark:text-red-400" />
  );
}

type SubmitResult = {
  validationResult: ValidationResult;
  detailDa: string;
  fieldResults: ModellingFieldResults;
  canRetry: boolean;
};

/**
 * The modelling_task answer surface — a genuinely different shape from
 * MathWorkspace's single math-field (three plain fields: a growth rate, a
 * predicted value, and a growth/decline choice), matching how a real
 * delprøve-2 item asks several sub-questions about one scenario rather
 * than one final symbolic answer.
 */
export function ModellingTaskWorkspace({
  config,
  onSubmit,
}: {
  config: ModellingTaskConfig;
  onSubmit: (ratePercentRaw: string, predictedValueRaw: string, isGrowth: boolean | null) => Promise<SubmitResult>;
}) {
  const [ratePercentRaw, setRatePercentRaw] = useState("");
  const [predictedValueRaw, setPredictedValueRaw] = useState("");
  const [isGrowth, setIsGrowth] = useState<boolean | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ detailDa: string; fieldResults: ModellingFieldResults } | null>(null);

  const [y0, y1] = config.dataPoints;
  const period = y1.x - y0.x;

  async function handleSubmit() {
    setIsSubmitting(true);
    try {
      const res = await onSubmit(ratePercentRaw, predictedValueRaw, isGrowth);
      setFeedback({ detailDa: res.detailDa, fieldResults: res.fieldResults });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-neutral-50 text-left text-neutral-500 dark:bg-neutral-900 dark:text-neutral-400">
              <th className="px-4 py-2 font-medium">År</th>
              <th className="px-4 py-2 font-medium capitalize">
                {config.variableLabel} ({config.variableUnit})
              </th>
            </tr>
          </thead>
          <tbody>
            {config.dataPoints.map((p) => (
              <tr key={p.x} className="border-t border-neutral-100 dark:border-neutral-800">
                <td className="px-4 py-2 font-mono">{p.x}</td>
                <td className="px-4 py-2 font-mono">{p.y.toLocaleString("da-DK")}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-200">
          a) Bestem den årlige vækstrate i procent
          <FieldStatus visible={!!feedback} ok={feedback?.fieldResults.rate ?? false} />
        </span>
        <div className="flex items-center gap-2">
          <input
            type="text"
            inputMode="decimal"
            value={ratePercentRaw}
            onChange={(e) => setRatePercentRaw(e.target.value)}
            placeholder="fx 5 eller -3,5"
            className="w-40 rounded-lg border border-neutral-300 px-3 py-2 font-mono transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
          <span className="text-neutral-400">%</span>
        </div>
      </label>

      <label className="flex flex-col gap-1.5 text-sm">
        <span className="flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-200">
          b) Forudsig {config.variableLabel} om {period} år mere (år {config.predictionX})
          <FieldStatus visible={!!feedback} ok={feedback?.fieldResults.prediction ?? false} />
        </span>
        <input
          type="text"
          inputMode="decimal"
          value={predictedValueRaw}
          onChange={(e) => setPredictedValueRaw(e.target.value)}
          placeholder={`fx 1200 ${config.variableUnit}`}
          className="w-48 rounded-lg border border-neutral-300 px-3 py-2 font-mono transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>

      <div className="flex flex-col gap-1.5 text-sm">
        <span className="flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-200">
          c) Er der tale om vækst eller aftagende udvikling?
          <FieldStatus visible={!!feedback} ok={feedback?.fieldResults.growth ?? false} />
        </span>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setIsGrowth(true)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              isGrowth === true
                ? "border-brand-400 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                : "border-neutral-300 text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-300"
            }`}
          >
            Vækst
          </button>
          <button
            type="button"
            onClick={() => setIsGrowth(false)}
            className={`rounded-lg border px-4 py-2 text-sm font-medium transition-colors ${
              isGrowth === false
                ? "border-brand-400 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                : "border-neutral-300 text-neutral-600 hover:border-neutral-400 dark:border-neutral-700 dark:text-neutral-300"
            }`}
          >
            Aftagende
          </button>
        </div>
      </div>

      {feedback && <p className="text-sm text-neutral-500 dark:text-neutral-400">{feedback.detailDa}</p>}

      <Button onClick={handleSubmit} isLoading={isSubmitting} className="self-start">
        <Send size={15} /> Aflever
      </Button>
    </div>
  );
}
