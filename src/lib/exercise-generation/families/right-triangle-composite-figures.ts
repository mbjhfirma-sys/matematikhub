import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * right-triangle.composite-figures.v1 — HF-MAT-C-16-06 ("Pythagoras i
 * sammensatte figurer"). Reproduces the manuscript's own box-diagonal
 * method exactly: apply Pythagoras TWICE — first on the bottom face
 * (length, width) to get the face diagonal d, then on d and the height
 * to get the space diagonal L. Mathematically L=√(length²+width²+
 * height²) in one step, but `buildExplanationDa` walks through BOTH
 * steps in order, as the manuscript itself insists on ("Vi begynder
 * ikke med at sætte alle tre mål ind... på én gang").
 */

const CURATED_BOXES: readonly [number, number, number][] = [
  [4, 3, 12],
  [3, 4, 12],
  [8, 6, 24],
  [6, 8, 24],
  [9, 12, 36],
  [12, 9, 36],
];

export type CompositeFiguresParams = { length: number; width: number; height: number };

function faceDiagonal(params: CompositeFiguresParams): number {
  return Math.sqrt(params.length * params.length + params.width * params.width);
}

function spaceDiagonal(params: CompositeFiguresParams): number {
  return Math.sqrt(params.length * params.length + params.width * params.width + params.height * params.height);
}

function buildCandidate(rng: Rng): CompositeFiguresParams {
  if (rng() < 0.5) {
    const [length, width, height] = pick(rng, CURATED_BOXES);
    return { length, width, height };
  }
  return { length: randInt(rng, 2, 15), width: randInt(rng, 2, 15), height: randInt(rng, 2, 15) };
}

function validateParams(params: CompositeFiguresParams): string[] {
  const issues: string[] = [];
  if (!(params.length > 0)) issues.push("length must be positive");
  if (!(params.width > 0)) issues.push("width must be positive");
  if (!(params.height > 0)) issues.push("height must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const rightTriangleCompositeFiguresFamily: ExerciseFamilyDefinition<CompositeFiguresParams, DecimalField> = {
  familyId: "right-triangle.composite-figures.v1",
  generatorVersion: "right-triangle-composite-figures-v1",
  supportedLessonCodes: ["HF-MAT-C-16-06"],
  requiredConcepts: ["pythagoras-anvendt-to-gange", "rumdiagonal"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): CompositeFiguresParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("right-triangle.composite-figures.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`\\sqrt{${params.length}^{2}+${params.width}^{2}+${params.height}^{2}}`, answerKey.expected, 0.015);
  },

  buildPromptDa(params) {
    return `En kasse er ${formatNumberDa(params.length)} m lang, ${formatNumberDa(params.width)} m bred og ${formatNumberDa(params.height)} m høj. Hvor lang er rumdiagonalen (fra et nederste hjørne til det modsatte øverste hjørne)? (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(spaceDiagonal(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    // Step 2 shows d² as the EXACT length²+width² sum (the raw integer
    // ingredients already in hand), never a rounded d re-squared — same
    // discipline as similar-triangles.unknown-side.v1's own fix this
    // chapter: never reuse a rounded intermediate in a further step
    // shown to the student.
    const dSquaredExact = params.length * params.length + params.width * params.width;
    const d = faceDiagonal(params);
    const L = spaceDiagonal(params);
    const dSign = Number.isInteger(d) ? "=" : "≈";
    const LSign = Number.isInteger(L) ? "=" : "≈";
    const dRounded = formatNumberDa(Math.round(d * 100) / 100);
    return (
      `Trin 1: bundens diagonal d = √(${params.length}²+${params.width}²) = √${dSquaredExact} ${dSign} ${dRounded} m. ` +
      `Trin 2: den lodrette kant (${formatNumberDa(params.height)} m) står vinkelret på bundens diagonal, så rumdiagonalen L = √(d²+${formatNumberDa(params.height)}²) = √(${dSquaredExact}+${params.height * params.height}) ${LSign} ${formatNumberDa(Math.round(L * 100) / 100)} m. ` +
      `(Samme svar som direkte via √(${params.length}²+${params.width}²+${params.height}²).)`
    );
  },

  buildHintsDa() {
    return ["Find først diagonalen i bundens rektangel (de to mål, der ikke er højden).", "Brug derefter DEN diagonal som den ene katete, sammen med højden, i en ny retvinklet trekant."];
  },

  boundaryParams() {
    return [
      { length: 4, width: 3, height: 12 }, // the manuscript's own worked example (d=5, L=13)
      { length: 8, width: 6, height: 24 },
    ];
  },
};
