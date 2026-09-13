import { formatNumber } from "./format";

export type PythagoreanInput = { a?: number; b?: number; c?: number };
export type CalculatorResult = { result: string; steps: string[] };

export function calculatePythagorean(input: PythagoreanInput): CalculatorResult {
  const provided = [input.a, input.b, input.c].filter(
    (v): v is number => v !== undefined && !Number.isNaN(v),
  );
  if (provided.length !== 2) {
    throw new Error("Indtast præcis to af de tre sider (a, b og hypotenusen c).");
  }
  if (provided.some((v) => v <= 0)) {
    throw new Error("Siderne skal være positive tal.");
  }

  if (input.a !== undefined && input.b !== undefined) {
    const sumSquares = input.a ** 2 + input.b ** 2;
    const c = Math.sqrt(sumSquares);
    return {
      result: `c = ${formatNumber(c)}`,
      steps: [
        `Pythagoras' sætning: a² + b² = c²`,
        `${formatNumber(input.a)}² + ${formatNumber(input.b)}² = c²`,
        `${formatNumber(input.a ** 2)} + ${formatNumber(input.b ** 2)} = ${formatNumber(sumSquares)}`,
        `c = √${formatNumber(sumSquares)} = ${formatNumber(c)}`,
      ],
    };
  }

  if (input.a !== undefined && input.c !== undefined) {
    if (input.c <= input.a) throw new Error("Hypotenusen c skal være længere end siden a.");
    const diff = input.c ** 2 - input.a ** 2;
    const b = Math.sqrt(diff);
    return {
      result: `b = ${formatNumber(b)}`,
      steps: [
        `Pythagoras' sætning: a² + b² = c² ⟹ b² = c² − a²`,
        `b² = ${formatNumber(input.c)}² − ${formatNumber(input.a)}²`,
        `b² = ${formatNumber(input.c ** 2)} − ${formatNumber(input.a ** 2)} = ${formatNumber(diff)}`,
        `b = √${formatNumber(diff)} = ${formatNumber(b)}`,
      ],
    };
  }

  const bVal = input.b!;
  const cVal = input.c!;
  if (cVal <= bVal) throw new Error("Hypotenusen c skal være længere end siden b.");
  const diff = cVal ** 2 - bVal ** 2;
  const a = Math.sqrt(diff);
  return {
    result: `a = ${formatNumber(a)}`,
    steps: [
      `Pythagoras' sætning: a² + b² = c² ⟹ a² = c² − b²`,
      `a² = ${formatNumber(cVal)}² − ${formatNumber(bVal)}²`,
      `a² = ${formatNumber(cVal ** 2)} − ${formatNumber(bVal ** 2)} = ${formatNumber(diff)}`,
      `a = √${formatNumber(diff)} = ${formatNumber(a)}`,
    ],
  };
}
