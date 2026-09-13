import { formatNumber } from "./format";

export type PercentageInput =
  | { mode: "of"; percent: number; base: number }
  | { mode: "isWhatPercent"; value: number; base: number }
  | { mode: "changeBy"; base: number; percent: number; direction: "increase" | "decrease" };

export type CalculatorResult = { result: string; steps: string[] };

export function calculatePercentage(input: PercentageInput): CalculatorResult {
  if (input.mode === "of") {
    const value = (input.percent / 100) * input.base;
    return {
      result: formatNumber(value),
      steps: [
        `${formatNumber(input.percent)}% af ${formatNumber(input.base)} = (${formatNumber(input.percent)} / 100) × ${formatNumber(input.base)}`,
        `= ${formatNumber(input.percent / 100)} × ${formatNumber(input.base)}`,
        `= ${formatNumber(value)}`,
      ],
    };
  }

  if (input.mode === "isWhatPercent") {
    if (input.base === 0) throw new Error("Grundtallet kan ikke være 0.");
    const percent = (input.value / input.base) * 100;
    return {
      result: `${formatNumber(percent)}%`,
      steps: [
        `${formatNumber(input.value)} som andel af ${formatNumber(input.base)} = (${formatNumber(input.value)} / ${formatNumber(input.base)}) × 100`,
        `= ${formatNumber(input.value / input.base)} × 100`,
        `= ${formatNumber(percent)}%`,
      ],
    };
  }

  const factor =
    input.direction === "increase" ? 1 + input.percent / 100 : 1 - input.percent / 100;
  const value = input.base * factor;
  const verb = input.direction === "increase" ? "forøget" : "formindsket";
  return {
    result: formatNumber(value),
    steps: [
      `${formatNumber(input.base)} ${verb} med ${formatNumber(input.percent)}%`,
      `Faktor: ${input.direction === "increase" ? "1 +" : "1 −"} ${formatNumber(input.percent)}/100 = ${formatNumber(factor)}`,
      `${formatNumber(input.base)} × ${formatNumber(factor)} = ${formatNumber(value)}`,
    ],
  };
}
