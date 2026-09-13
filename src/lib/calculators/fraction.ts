import { formatNumber } from "./format";

function gcd(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) {
    [a, b] = [b, a % b];
  }
  return a || 1;
}

export type FractionInput = {
  n1: number;
  d1: number;
  op: "+" | "-" | "×" | "÷";
  n2: number;
  d2: number;
};

export type CalculatorResult = { result: string; steps: string[] };

export function calculateFraction(input: FractionInput): CalculatorResult {
  const { n1, d1, op, n2, d2 } = input;
  if (d1 === 0 || d2 === 0) throw new Error("Nævneren må ikke være 0.");

  let resultN: number;
  let resultD: number;
  const steps: string[] = [];

  if (op === "+" || op === "-") {
    const commonD = d1 * d2;
    const scaledN1 = n1 * d2;
    const scaledN2 = n2 * d1;
    steps.push(`Find fælles nævner: ${d1} × ${d2} = ${commonD}`);
    steps.push(`${n1}/${d1} = ${scaledN1}/${commonD}, og ${n2}/${d2} = ${scaledN2}/${commonD}`);
    resultN = op === "+" ? scaledN1 + scaledN2 : scaledN1 - scaledN2;
    resultD = commonD;
    steps.push(`${scaledN1}/${commonD} ${op} ${scaledN2}/${commonD} = ${resultN}/${resultD}`);
  } else if (op === "×") {
    resultN = n1 * n2;
    resultD = d1 * d2;
    steps.push(`Gang tæller med tæller og nævner med nævner: (${n1}×${n2}) / (${d1}×${d2}) = ${resultN}/${resultD}`);
  } else {
    if (n2 === 0) throw new Error("Kan ikke dividere med en brøk, der er 0.");
    resultN = n1 * d2;
    resultD = d1 * n2;
    steps.push(`Divider ved at gange med den omvendte brøk: ${n1}/${d1} × ${d2}/${n2} = ${resultN}/${resultD}`);
  }

  const divisor = gcd(resultN, resultD);
  let finalN = resultN / divisor;
  let finalD = resultD / divisor;
  if (finalD < 0) {
    finalN = -finalN;
    finalD = -finalD;
  }

  if (divisor > 1) {
    steps.push(`Forkort med ${divisor}: ${resultN}/${resultD} = ${finalN}/${finalD}`);
  }

  return {
    result: `${finalN}/${finalD} (= ${formatNumber(finalN / finalD)})`,
    steps,
  };
}
