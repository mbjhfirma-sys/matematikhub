"use client";

import { useState } from "react";
import { CalculatorShell } from "./CalculatorShell";
import { NumberField, SelectField, parseNumber } from "./fields";
import { calculateAreaVolume, type AreaVolumeInput } from "@/lib/calculators/area-volume";

const SHAPES: { value: AreaVolumeInput["shape"]; label: string; fields: string[] }[] = [
  { value: "rectangle", label: "Rektangel (areal)", fields: ["length", "width"] },
  { value: "square", label: "Kvadrat (areal)", fields: ["side"] },
  { value: "triangle", label: "Trekant (areal)", fields: ["base", "height"] },
  { value: "circle", label: "Cirkel (areal)", fields: ["radius"] },
  { value: "cube", label: "Terning (rumfang)", fields: ["side"] },
  { value: "rectangularPrism", label: "Kasse (rumfang)", fields: ["length", "width", "height"] },
  { value: "sphere", label: "Kugle (rumfang)", fields: ["radius"] },
  { value: "cylinder", label: "Cylinder (rumfang)", fields: ["radius", "height"] },
];

const FIELD_LABELS: Record<string, string> = {
  length: "Længde",
  width: "Bredde",
  side: "Side",
  base: "Grundlinje",
  height: "Højde",
  radius: "Radius",
};

export function AreaVolumeCalculator() {
  const [shape, setShape] = useState<AreaVolumeInput["shape"]>("rectangle");
  const [values, setValues] = useState<Record<string, string>>({});
  const [result, setResult] = useState<string | null>(null);
  const [steps, setSteps] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  const activeShape = SHAPES.find((s) => s.value === shape)!;

  function handleCalculate() {
    try {
      const parsed: Record<string, number> = {};
      for (const field of activeShape.fields) {
        parsed[field] = parseNumber(values[field] ?? "");
      }
      const res = calculateAreaVolume({ shape, ...parsed } as AreaVolumeInput);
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
      title="Areal og rumfang"
      description="Vælg en figur og indtast dens mål."
      onCalculate={handleCalculate}
      result={result}
      steps={steps}
      error={error}
    >
      <SelectField
        label="Figur"
        value={shape}
        onChange={(v) => setShape(v as AreaVolumeInput["shape"])}
        options={SHAPES}
      />
      <div className="grid grid-cols-3 gap-3">
        {activeShape.fields.map((field) => (
          <NumberField
            key={field}
            label={FIELD_LABELS[field]}
            value={values[field] ?? ""}
            onChange={(v) => setValues((prev) => ({ ...prev, [field]: v }))}
          />
        ))}
      </div>
    </CalculatorShell>
  );
}
