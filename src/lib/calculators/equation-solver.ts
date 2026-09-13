import { formatNumber } from "./format";

export type EquationInput =
  | { type: "linear"; a: number; b: number; c: number }
  | { type: "quadratic"; a: number; b: number; c: number };

export type CalculatorResult = { result: string; steps: string[] };

export function calculateEquation(input: EquationInput): CalculatorResult {
  if (input.type === "linear") {
    if (input.a === 0) throw new Error("a må ikke være 0 i en lineær ligning.");
    const x = (input.c - input.b) / input.a;
    return {
      result: `x = ${formatNumber(x)}`,
      steps: [
        `Ligning: ${formatNumber(input.a)}x + ${formatNumber(input.b)} = ${formatNumber(input.c)}`,
        `Træk ${formatNumber(input.b)} fra på begge sider: ${formatNumber(input.a)}x = ${formatNumber(input.c - input.b)}`,
        `Divider med ${formatNumber(input.a)}: x = ${formatNumber(input.c - input.b)} / ${formatNumber(input.a)} = ${formatNumber(x)}`,
      ],
    };
  }

  if (input.a === 0) throw new Error("a må ikke være 0 i en andengradsligning.");
  const discriminant = input.b ** 2 - 4 * input.a * input.c;
  const baseSteps = [
    `Ligning: ${formatNumber(input.a)}x² + ${formatNumber(input.b)}x + ${formatNumber(input.c)} = 0`,
    `Diskriminant: d = b² − 4ac = ${formatNumber(input.b)}² − 4×${formatNumber(input.a)}×${formatNumber(input.c)} = ${formatNumber(discriminant)}`,
  ];

  if (discriminant < 0) {
    return {
      result: "Ingen reelle løsninger",
      steps: [...baseSteps, `Diskriminanten er negativ, så ligningen har ingen reelle løsninger.`],
    };
  }

  const sqrtD = Math.sqrt(discriminant);
  const x1 = (-input.b + sqrtD) / (2 * input.a);

  if (discriminant === 0) {
    return {
      result: `x = ${formatNumber(x1)}`,
      steps: [
        ...baseSteps,
        `Diskriminanten er 0, så der er én løsning: x = −b / 2a = ${formatNumber(-input.b)} / ${formatNumber(2 * input.a)} = ${formatNumber(x1)}`,
      ],
    };
  }

  const x2 = (-input.b - sqrtD) / (2 * input.a);
  return {
    result: `x₁ = ${formatNumber(x1)}, x₂ = ${formatNumber(x2)}`,
    steps: [
      ...baseSteps,
      `x = (−b ± √d) / 2a`,
      `x₁ = (${formatNumber(-input.b)} + ${formatNumber(sqrtD)}) / ${formatNumber(2 * input.a)} = ${formatNumber(x1)}`,
      `x₂ = (${formatNumber(-input.b)} − ${formatNumber(sqrtD)}) / ${formatNumber(2 * input.a)} = ${formatNumber(x2)}`,
    ],
  };
}
