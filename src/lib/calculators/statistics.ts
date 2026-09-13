import { formatNumber } from "./format";

export type StatisticsInput = { values: number[] };
export type CalculatorResult = { result: string; steps: string[] };

export function calculateStatistics(input: StatisticsInput): CalculatorResult {
  const values = input.values;
  if (values.length === 0) throw new Error("Indtast mindst ét tal.");

  const n = values.length;
  const sum = values.reduce((a, b) => a + b, 0);
  const mean = sum / n;

  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(n / 2);
  const median = n % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

  const frequency = new Map<number, number>();
  for (const v of values) frequency.set(v, (frequency.get(v) ?? 0) + 1);
  const maxFreq = Math.max(...frequency.values());
  const modes = [...frequency.entries()].filter(([, f]) => f === maxFreq).map(([v]) => v);
  const modeText = maxFreq === 1 ? "ingen (alle tal optræder lige ofte)" : modes.map((m) => formatNumber(m)).join(", ");

  const range = sorted[n - 1] - sorted[0];
  const variance = n > 1 ? values.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (n - 1) : 0;
  const stdDev = Math.sqrt(variance);

  return {
    result: `Middelværdi = ${formatNumber(mean)}, Median = ${formatNumber(median)}`,
    steps: [
      `Data (sorteret): ${sorted.map((v) => formatNumber(v)).join(", ")}`,
      `Middelværdi = sum / antal = ${formatNumber(sum)} / ${n} = ${formatNumber(mean)}`,
      `Median = ${n % 2 === 0 ? "gennemsnit af de to midterste tal" : "det midterste tal"} = ${formatNumber(median)}`,
      `Typetal (mode) = ${modeText}`,
      `Variationsbredde = størst − mindst = ${formatNumber(sorted[n - 1])} − ${formatNumber(sorted[0])} = ${formatNumber(range)}`,
      n > 1
        ? `Spredning (stikprøve-standardafvigelse) ≈ ${formatNumber(stdDev)}`
        : `Spredning kan ikke beregnes med kun ét tal.`,
    ],
  };
}
