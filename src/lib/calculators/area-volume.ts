import { formatNumber } from "./format";

export type AreaVolumeInput =
  | { shape: "rectangle"; length: number; width: number }
  | { shape: "square"; side: number }
  | { shape: "triangle"; base: number; height: number }
  | { shape: "circle"; radius: number }
  | { shape: "cube"; side: number }
  | { shape: "rectangularPrism"; length: number; width: number; height: number }
  | { shape: "sphere"; radius: number }
  | { shape: "cylinder"; radius: number; height: number };

export type CalculatorResult = { result: string; steps: string[] };

function assertPositive(input: AreaVolumeInput) {
  for (const [key, value] of Object.entries(input)) {
    if (key === "shape") continue;
    if (typeof value === "number" && (!Number.isFinite(value) || value <= 0)) {
      throw new Error(`${key} skal være et positivt tal.`);
    }
  }
}

export function calculateAreaVolume(input: AreaVolumeInput): CalculatorResult {
  assertPositive(input);

  switch (input.shape) {
    case "rectangle": {
      const area = input.length * input.width;
      return {
        result: `Areal = ${formatNumber(area)}`,
        steps: [
          `Areal af rektangel = længde × bredde`,
          `= ${formatNumber(input.length)} × ${formatNumber(input.width)} = ${formatNumber(area)}`,
        ],
      };
    }
    case "square": {
      const area = input.side ** 2;
      return {
        result: `Areal = ${formatNumber(area)}`,
        steps: [`Areal af kvadrat = side²`, `= ${formatNumber(input.side)}² = ${formatNumber(area)}`],
      };
    }
    case "triangle": {
      const area = 0.5 * input.base * input.height;
      return {
        result: `Areal = ${formatNumber(area)}`,
        steps: [
          `Areal af trekant = ½ × grundlinje × højde`,
          `= ½ × ${formatNumber(input.base)} × ${formatNumber(input.height)} = ${formatNumber(area)}`,
        ],
      };
    }
    case "circle": {
      const area = Math.PI * input.radius ** 2;
      return {
        result: `Areal = ${formatNumber(area)}`,
        steps: [`Areal af cirkel = π × r²`, `= π × ${formatNumber(input.radius)}² = ${formatNumber(area)}`],
      };
    }
    case "cube": {
      const volume = input.side ** 3;
      return {
        result: `Rumfang = ${formatNumber(volume)}`,
        steps: [`Rumfang af terning = side³`, `= ${formatNumber(input.side)}³ = ${formatNumber(volume)}`],
      };
    }
    case "rectangularPrism": {
      const volume = input.length * input.width * input.height;
      return {
        result: `Rumfang = ${formatNumber(volume)}`,
        steps: [
          `Rumfang = længde × bredde × højde`,
          `= ${formatNumber(input.length)} × ${formatNumber(input.width)} × ${formatNumber(input.height)} = ${formatNumber(volume)}`,
        ],
      };
    }
    case "sphere": {
      const volume = (4 / 3) * Math.PI * input.radius ** 3;
      return {
        result: `Rumfang = ${formatNumber(volume)}`,
        steps: [
          `Rumfang af kugle = (4/3) × π × r³`,
          `= (4/3) × π × ${formatNumber(input.radius)}³ = ${formatNumber(volume)}`,
        ],
      };
    }
    case "cylinder": {
      const volume = Math.PI * input.radius ** 2 * input.height;
      return {
        result: `Rumfang = ${formatNumber(volume)}`,
        steps: [
          `Rumfang af cylinder = π × r² × højde`,
          `= π × ${formatNumber(input.radius)}² × ${formatNumber(input.height)} = ${formatNumber(volume)}`,
        ],
      };
    }
  }
}
