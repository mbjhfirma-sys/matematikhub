"use client";

import { useState } from "react";
import { CalculatorShell } from "./CalculatorShell";
import { NumberField, SelectField, parseNumber } from "./fields";
import { calculatePercentage } from "@/lib/calculators/percentage";

const MODES = [
  { value: "of", label: "Find X% af et tal" },
  { value: "isWhatPercent", label: "Hvor mange % er et tal af et andet?" },
  { value: "changeBy", label: "Forøg/formindsk et tal med X%" },
];

export function PercentageCalculator() {
  const [mode, setMode] = useState("of");
  const [percent, setPercent] = useState("");
  const [base, setBase] = useState("");
  const [value, setValue] = useState("");
  const [direction, setDirection] = useState<"increase" | "decrease">("increase");
  const [result, setResult] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handleCalculate() {
    try {
      let res;
      if (mode === "of") {
        res = calculatePercentage({ mode: "of", percent: parseNumber(percent), base: parseNumber(base) });
      } else if (mode === "isWhatPercent") {
        res = calculatePercentage({ mode: "isWhatPercent", value: parseNumber(value), base: parseNumber(base) });
      } else {
        res = calculatePercentage({ mode: "changeBy", base: parseNumber(base), percent: parseNumber(percent), direction });
      }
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
      title="Procentregning"
      description="Beregn procentdel, andel eller ændring i procent."
      onCalculate={handleCalculate}
      result={result}
      steps={steps}
      error={error}
    >
      <SelectField label="Type" value={mode} onChange={setMode} options={MODES} />

      {mode === "of" && (
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Procent" value={percent} onChange={setPercent} placeholder="fx 20" />
          <NumberField label="Af tallet" value={base} onChange={setBase} placeholder="fx 150" />
        </div>
      )}

      {mode === "isWhatPercent" && (
        <div className="grid grid-cols-2 gap-3">
          <NumberField label="Tal" value={value} onChange={setValue} placeholder="fx 30" />
          <NumberField label="Ud af" value={base} onChange={setBase} placeholder="fx 150" />
        </div>
      )}

      {mode === "changeBy" && (
        <div className="grid grid-cols-3 gap-3">
          <NumberField label="Tal" value={base} onChange={setBase} placeholder="fx 150" />
          <NumberField label="Procent" value={percent} onChange={setPercent} placeholder="fx 20" />
          <SelectField
            label="Retning"
            value={direction}
            onChange={(v) => setDirection(v as "increase" | "decrease")}
            options={[
              { value: "increase", label: "Forøg" },
              { value: "decrease", label: "Formindsk" },
            ]}
          />
        </div>
      )}
    </CalculatorShell>
  );
}
