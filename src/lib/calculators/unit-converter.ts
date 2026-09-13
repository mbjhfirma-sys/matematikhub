import { formatNumber } from "./format";

export type UnitCategory = "length" | "weight" | "volume" | "temperature";
export type UnitConverterInput = {
  category: UnitCategory;
  fromUnit: string;
  toUnit: string;
  value: number;
};
export type CalculatorResult = { result: string; steps: string[] };

const FACTORS: Record<Exclude<UnitCategory, "temperature">, Record<string, number>> = {
  length: { mm: 0.001, cm: 0.01, m: 1, km: 1000 },
  weight: { g: 0.001, kg: 1, ton: 1000 },
  volume: { ml: 0.001, l: 1, "m³": 1000 },
};

export function calculateUnitConversion(input: UnitConverterInput): CalculatorResult {
  const { category, fromUnit, toUnit, value } = input;

  if (category === "temperature") {
    return convertTemperature(fromUnit, toUnit, value);
  }

  const table = FACTORS[category];
  if (!(fromUnit in table) || !(toUnit in table)) {
    throw new Error("Ukendt enhed for den valgte kategori.");
  }

  const baseValue = value * table[fromUnit];
  const result = baseValue / table[toUnit];

  return {
    result: `${formatNumber(result)} ${toUnit}`,
    steps: [
      `Omregn til grundenhed: ${formatNumber(value)} ${fromUnit} × ${table[fromUnit]} = ${formatNumber(baseValue)}`,
      `Omregn til ${toUnit}: ${formatNumber(baseValue)} / ${table[toUnit]} = ${formatNumber(result)} ${toUnit}`,
    ],
  };
}

function convertTemperature(from: string, to: string, value: number): CalculatorResult {
  const steps: string[] = [];
  let celsius: number;

  if (from === "celsius") {
    celsius = value;
  } else if (from === "fahrenheit") {
    celsius = (value - 32) * (5 / 9);
    steps.push(`°C = (${formatNumber(value)} − 32) × 5/9 = ${formatNumber(celsius)}`);
  } else {
    celsius = value - 273.15;
    steps.push(`°C = ${formatNumber(value)} − 273,15 = ${formatNumber(celsius)}`);
  }

  let result: number;
  let unitLabel: string;
  if (to === "celsius") {
    result = celsius;
    unitLabel = "°C";
  } else if (to === "fahrenheit") {
    result = celsius * (9 / 5) + 32;
    unitLabel = "°F";
    steps.push(`°F = ${formatNumber(celsius)} × 9/5 + 32 = ${formatNumber(result)}`);
  } else {
    result = celsius + 273.15;
    unitLabel = "K";
    steps.push(`K = ${formatNumber(celsius)} + 273,15 = ${formatNumber(result)}`);
  }

  if (steps.length === 0) {
    steps.push(`${formatNumber(value)} °C er allerede i den ønskede enhed.`);
  }

  return { result: `${formatNumber(result)} ${unitLabel}`, steps };
}
