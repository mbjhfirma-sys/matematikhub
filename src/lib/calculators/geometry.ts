import { formatNumber } from "./format";

export type GeometryInput = { angleA: number; angleB: number };
export type CalculatorResult = { result: string; steps: string[] };

export function calculateGeometry(input: GeometryInput): CalculatorResult {
  const { angleA, angleB } = input;
  if (angleA <= 0 || angleB <= 0 || angleA + angleB >= 180) {
    throw new Error("Vinklerne skal være positive, og deres sum skal være mindre end 180°.");
  }
  const angleC = 180 - angleA - angleB;
  const angles = [angleA, angleB, angleC];

  let classification: string;
  if (angles.some((a) => Math.abs(a - 90) < 1e-9)) classification = "en retvinklet trekant";
  else if (angles.some((a) => a > 90)) classification = "en stumpvinklet trekant";
  else classification = "en spidsvinklet trekant";

  return {
    result: `Tredje vinkel = ${formatNumber(angleC)}° — ${classification}`,
    steps: [
      `Vinkelsummen i en trekant er altid 180°`,
      `Tredje vinkel = 180° − ${formatNumber(angleA)}° − ${formatNumber(angleB)}° = ${formatNumber(angleC)}°`,
      `Trekanten er ${classification}, fordi ${
        angles.some((a) => Math.abs(a - 90) < 1e-9)
          ? "en af vinklerne er 90°"
          : angles.some((a) => a > 90)
            ? "en af vinklerne er over 90°"
            : "alle vinkler er under 90°"
      }.`,
    ],
  };
}
