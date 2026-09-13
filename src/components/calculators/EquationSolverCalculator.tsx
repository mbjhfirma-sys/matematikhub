"use client";

import { useState } from "react";
import { CalculatorShell } from "./CalculatorShell";
import { NumberField, SelectField, parseNumber } from "./fields";
import { calculateEquation } from "@/lib/calculators/equation-solver";

export function EquationSolverCalculator() {
  const [type, setType] = useState<"linear" | "quadratic">("linear");
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [c, setC] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handleCalculate() {
    try {
      const res = calculateEquation({
        type,
        a: parseNumber(a),
        b: parseNumber(b),
        c: parseNumber(c),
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
      title="Ligningsløser"
      description={
        type === "linear"
          ? "Løs en lineær ligning på formen ax + b = c."
          : "Løs en andengradsligning på formen ax² + bx + c = 0."
      }
      onCalculate={handleCalculate}
      result={result}
      steps={steps}
      error={error}
    >
      <SelectField
        label="Ligningstype"
        value={type}
        onChange={(v) => setType(v as "linear" | "quadratic")}
        options={[
          { value: "linear", label: "Lineær: ax + b = c" },
          { value: "quadratic", label: "Andengradsligning: ax² + bx + c = 0" },
        ]}
      />
      <div className="grid grid-cols-3 gap-3">
        <NumberField label="a" value={a} onChange={setA} placeholder="fx 2" />
        <NumberField label="b" value={b} onChange={setB} placeholder="fx 3" />
        <NumberField label="c" value={c} onChange={setC} placeholder="fx 11" />
      </div>
    </CalculatorShell>
  );
}
