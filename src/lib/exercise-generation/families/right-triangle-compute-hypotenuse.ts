import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * right-triangle.compute-hypotenuse.v1 — HF-MAT-C-16-04 ("Beregning af
 * hypotenusen"). c = √(a²+b²). About half of generated instances use a
 * known Pythagorean triple (clean integer answer, matching the
 * manuscript's own 5-12-13 example); the rest allow a genuinely
 * irrational length (matching the manuscript's own 4,4->√32≈5,66
 * example), rounded like every other geometry family.
 */

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [9, 12, 15],
];

export type ComputeHypotenuseParams = { a: number; b: number };

function hypotenuse(params: ComputeHypotenuseParams): number {
  return Math.sqrt(params.a * params.a + params.b * params.b);
}

function buildCandidate(rng: Rng): ComputeHypotenuseParams {
  if (rng() < 0.5) {
    const triple = pick(rng, TRIPLES);
    const [a, b] = rng() < 0.5 ? [triple[0], triple[1]] : [triple[1], triple[0]];
    return { a, b };
  }
  return { a: randInt(rng, 2, 20), b: randInt(rng, 2, 20) };
}

function validateParams(params: ComputeHypotenuseParams): string[] {
  const issues: string[] = [];
  if (!(params.a > 0)) issues.push("a must be positive");
  if (!(params.b > 0)) issues.push("b must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const rightTriangleComputeHypotenuseFamily: ExerciseFamilyDefinition<ComputeHypotenuseParams, DecimalField> = {
  familyId: "right-triangle.compute-hypotenuse.v1",
  generatorVersion: "right-triangle-compute-hypotenuse-v1",
  supportedLessonCodes: ["HF-MAT-C-16-04"],
  requiredConcepts: ["c-lig-roden-af-a-i-anden-plus-b-i-anden"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ComputeHypotenuseParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("right-triangle.compute-hypotenuse.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`\\sqrt{${params.a}^{2}+${params.b}^{2}}`, answerKey.expected, 0.015);
  },

  buildPromptDa(params) {
    return `En retvinklet trekant har kateterne ${formatNumberDa(params.a)} og ${formatNumberDa(params.b)} cm. Hvor lang er hypotenusen? (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(hypotenuse(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const aa = params.a * params.a;
    const bb = params.b * params.b;
    const sum = aa + bb;
    const c = hypotenuse(params);
    // "=" for an exact perfect-square result, "≈" only for a genuinely
    // rounded one — the manuscript itself draws this exact distinction
    // ("Her bruger jeg et tilnærmelsestegn foran det afrundede tal...
    // Kvadratroden af 32 er det eksakte svar").
    const isExact = Number.isInteger(c);
    const sign = isExact ? "=" : "≈";
    return `c = √(a²+b²) = √(${params.a}²+${params.b}²) = √(${aa}+${bb}) = √${sum} ${sign} ${formatNumberDa(Math.round(c * 100) / 100)} cm.`;
  },

  buildHintsDa() {
    return ["Kvadrer begge kateter, læg kvadraterne sammen, og tag til sidst kvadratroden af HELE summen — ikke af hver katete for sig."];
  },

  boundaryParams() {
    return [
      { a: 5, b: 12 }, // manuscript: c=13
      { a: 4, b: 4 }, // manuscript: c=√32≈5,66
      { a: 9, b: 12 }, // manuscript: c=15
    ];
  },
};
