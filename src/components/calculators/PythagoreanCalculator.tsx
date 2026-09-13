"use client";

import { useState } from "react";
import { CalculatorShell } from "./CalculatorShell";
import { NumberField, parseNumber } from "./fields";
import { calculatePythagorean } from "@/lib/calculators/pythagorean";

export function PythagoreanCalculator() {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [c, setC] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handleCalculate() {
    try {
      const parsed = {
        a: a.trim() ? parseNumber(a) : undefined,
        b: b.trim() ? parseNumber(b) : undefined,
        c: c.trim() ? parseNumber(c) : undefined,
      };
      const res = calculatePythagorean(parsed);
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
      title="Pythagoras' sætning"
      description="Indtast to af de tre sider i en retvinklet trekant — den tredje beregnes for dig."
      onCalculate={handleCalculate}
      result={result}
      steps={steps}
      error={error}
    >
      <div className="grid grid-cols-3 gap-3">
        <NumberField label="Katete a" value={a} onChange={setA} placeholder="fx 3" />
        <NumberField label="Katete b" value={b} onChange={setB} placeholder="fx 4" />
        <NumberField label="Hypotenuse c" value={c} onChange={setC} placeholder="fx 5" />
      </div>
    </CalculatorShell>
  );
}
