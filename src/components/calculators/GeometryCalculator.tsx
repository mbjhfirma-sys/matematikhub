"use client";

import { useState } from "react";
import { CalculatorShell } from "./CalculatorShell";
import { NumberField, parseNumber } from "./fields";
import { calculateGeometry } from "@/lib/calculators/geometry";

export function GeometryCalculator() {
  const [angleA, setAngleA] = useState("");
  const [angleB, setAngleB] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handleCalculate() {
    try {
      const res = calculateGeometry({ angleA: parseNumber(angleA), angleB: parseNumber(angleB) });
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
      title="Trekantsberegner"
      description="Indtast to vinkler i en trekant for at finde den tredje og klassificere trekanten."
      onCalculate={handleCalculate}
      result={result}
      steps={steps}
      error={error}
    >
      <div className="grid grid-cols-2 gap-3">
        <NumberField label="Vinkel A (grader)" value={angleA} onChange={setAngleA} placeholder="fx 60" />
        <NumberField label="Vinkel B (grader)" value={angleB} onChange={setAngleB} placeholder="fx 70" />
      </div>
    </CalculatorShell>
  );
}
