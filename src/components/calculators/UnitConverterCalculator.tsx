"use client";

import { useMemo, useState } from "react";
import { CalculatorShell } from "./CalculatorShell";
import { NumberField, SelectField, parseNumber } from "./fields";
import { calculateUnitConversion, type UnitCategory } from "@/lib/calculators/unit-converter";

const CATEGORY_UNITS: Record<UnitCategory, string[]> = {
  length: ["mm", "cm", "m", "km"],
  weight: ["g", "kg", "ton"],
  volume: ["ml", "l", "m³"],
  temperature: ["celsius", "fahrenheit", "kelvin"],
};

const CATEGORY_LABELS: { value: UnitCategory; label: string }[] = [
  { value: "length", label: "Længde" },
  { value: "weight", label: "Vægt" },
  { value: "volume", label: "Rumfang" },
  { value: "temperature", label: "Temperatur" },
];

export function UnitConverterCalculator() {
  const [category, setCategory] = useState<UnitCategory>("length");
  const units = useMemo(() => CATEGORY_UNITS[category], [category]);
  const [fromUnit, setFromUnit] = useState(units[0]);
  const [toUnit, setToUnit] = useState(units[1]);
  const [value, setValue] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  function handleCategoryChange(v: string) {
    const nextCategory = v as UnitCategory;
    setCategory(nextCategory);
    setFromUnit(CATEGORY_UNITS[nextCategory][0]);
    setToUnit(CATEGORY_UNITS[nextCategory][1]);
  }

  function handleCalculate() {
    try {
      const res = calculateUnitConversion({ category, fromUnit, toUnit, value: parseNumber(value) });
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
      title="Enhedsomregner"
      description="Omregn mellem længde-, vægt-, rumfangs- og temperaturenheder."
      onCalculate={handleCalculate}
      result={result}
      steps={steps}
      error={error}
    >
      <SelectField label="Kategori" value={category} onChange={handleCategoryChange} options={CATEGORY_LABELS} />
      <div className="grid grid-cols-3 gap-3">
        <NumberField label="Værdi" value={value} onChange={setValue} placeholder="fx 100" />
        <SelectField
          label="Fra"
          value={fromUnit}
          onChange={setFromUnit}
          options={units.map((u) => ({ value: u, label: u }))}
        />
        <SelectField
          label="Til"
          value={toUnit}
          onChange={setToUnit}
          options={units.map((u) => ({ value: u, label: u }))}
        />
      </div>
    </CalculatorShell>
  );
}
