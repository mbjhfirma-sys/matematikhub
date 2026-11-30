"use client";

import { useState } from "react";
import { CalculatorShell } from "./CalculatorShell";
import { calculateStatistics } from "@/lib/calculators/statistics";

export function StatisticsCalculator() {
  const [input, setInput] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handleCalculate() {
    try {
      const values = input
        .split(/[\s,;]+/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => {
          const n = Number(s.replace(",", "."));
          if (Number.isNaN(n)) throw new Error(`Ugyldigt tal: "${s}"`);
          return n;
        });

      const res = calculateStatistics({ values });
      setResult(res.result);
      setSteps(res.steps);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ugyldigt input.");
      setResult(null);
      setSteps([]);
    }
  }

  return (
    <CalculatorShell
      title="Statistik"
      description="Indtast en række tal (adskilt med mellemrum eller komma) for at få middelværdi, median, typetal, variationsbredde og spredning."
      onCalculate={handleCalculate}
      result={result}
      steps={steps}
      error={error}
    >
      <label className="flex flex-col gap-1.5 text-sm">
        <span className="font-medium text-neutral-700 dark:text-neutral-200">Tal</span>
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="fx 4, 8, 6, 5, 3, 8"
          rows={3}
          className="rounded-lg border border-neutral-300 px-3 py-2.5 transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>
    </CalculatorShell>
  );
}
