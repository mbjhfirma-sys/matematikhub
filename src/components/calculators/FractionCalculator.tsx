"use client";

import { useState } from "react";
import { CalculatorShell } from "./CalculatorShell";
import { NumberField, SelectField, parseNumber } from "./fields";
import { calculateFraction } from "@/lib/calculators/fraction";

export function FractionCalculator() {
  const [n1, setN1] = useState("");
  const [d1, setD1] = useState("");
  const [op, setOp] = useState<"+" | "-" | "×" | "÷">("+");
  const [n2, setN2] = useState("");
  const [d2, setD2] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handleCalculate() {
    try {
      const res = calculateFraction({
        n1: parseNumber(n1),
        d1: parseNumber(d1),
        op,
        n2: parseNumber(n2),
        d2: parseNumber(d2),
      });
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
      title="Brøkregning"
      description="Læg sammen, træk fra, gang eller divider to brøker."
      onCalculate={handleCalculate}
      result={result}
      steps={steps}
      error={error}
    >
      <div className="grid grid-cols-5 items-end gap-2">
        <NumberField label="Tæller 1" value={n1} onChange={setN1} placeholder="1" />
        <NumberField label="Nævner 1" value={d1} onChange={setD1} placeholder="2" />
        <SelectField
          label="Operation"
          value={op}
          onChange={(v) => setOp(v as "+" | "-" | "×" | "÷")}
          options={[
            { value: "+", label: "+" },
            { value: "-", label: "−" },
            { value: "×", label: "×" },
            { value: "÷", label: "÷" },
          ]}
        />
        <NumberField label="Tæller 2" value={n2} onChange={setN2} placeholder="1" />
        <NumberField label="Nævner 2" value={d2} onChange={setD2} placeholder="3" />
      </div>
    </CalculatorShell>
  );
}
