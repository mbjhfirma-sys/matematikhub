import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * right-triangle.compute-leg.v1 — HF-MAT-C-16-05 ("Beregning af en
 * katete"). a = √(c²−b²). `validateParams` enforces c>b directly — the
 * manuscript's own named safeguard ("hvis udtrykket under rodtegnet
 * bliver NEGATIVT... hypotenusen skal altid være den LÆNGSTE side").
 */

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [9, 12, 15],
];

export type ComputeLegParams = { c: number; bKnown: number };

function leg(params: ComputeLegParams): number {
  return Math.sqrt(params.c * params.c - params.bKnown * params.bKnown);
}

function buildCandidate(rng: Rng): ComputeLegParams {
  if (rng() < 0.5) {
    const triple = pick(rng, TRIPLES);
    const bKnown = rng() < 0.5 ? triple[0] : triple[1];
    return { c: triple[2], bKnown };
  }
  const bKnown = randInt(rng, 3, 15);
  const c = bKnown + randInt(rng, 2, 15);
  return { c, bKnown };
}

function validateParams(params: ComputeLegParams): string[] {
  const issues: string[] = [];
  if (!(params.bKnown > 0)) issues.push("bKnown must be positive");
  if (!(params.c > params.bKnown)) issues.push("c (hypotenuse) must be strictly greater than bKnown — the hypotenuse is always the longest side");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const rightTriangleComputeLegFamily: ExerciseFamilyDefinition<ComputeLegParams, DecimalField> = {
  familyId: "right-triangle.compute-leg.v1",
  generatorVersion: "right-triangle-compute-leg-v1",
  supportedLessonCodes: ["HF-MAT-C-16-05"],
  requiredConcepts: ["a-lig-roden-af-c-i-anden-minus-b-i-anden"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ComputeLegParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("right-triangle.compute-leg.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`\\sqrt{${params.c}^{2}-${params.bKnown}^{2}}`, answerKey.expected, 0.015);
  },

  buildPromptDa(params) {
    return `En retvinklet trekant har hypotenusen ${formatNumberDa(params.c)} cm og en katete på ${formatNumberDa(params.bKnown)} cm. Hvor lang er den anden katete? (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(leg(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const cc = params.c * params.c;
    const bb = params.bKnown * params.bKnown;
    const diff = cc - bb;
    const a = leg(params);
    const sign = Number.isInteger(a) ? "=" : "≈";
    return `a = √(c²−b²) = √(${params.c}²−${params.bKnown}²) = √(${cc}−${bb}) = √${diff} ${sign} ${formatNumberDa(Math.round(a * 100) / 100)} cm.`;
  },

  buildHintsDa() {
    return ["Kvadrer hypotenusen og den kendte katete, TRÆK den kendte katetes kvadrat fra hypotenusens kvadrat, og tag til sidst kvadratroden."];
  },

  boundaryParams() {
    return [
      { c: 10, bKnown: 6 }, // manuscript: a=8
      { c: 13, bKnown: 5 }, // manuscript: b=12
    ];
  },
};
