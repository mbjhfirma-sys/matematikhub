import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-construction.composite-quadrilateral-area.v1 —
 * HF-MAT-C-18-10 ("Sammensatte geometriske konstruktioner"). Reproduces
 * the manuscript's own method exactly: a quadrilateral split by one
 * diagonal into two triangles (here always two RIGHT triangles sharing
 * the diagonal, as in the manuscript's own 6-8-10 / 10-24-26 example) —
 * each sub-triangle's area is ½·(product of its two shortest sides),
 * since the hypotenuse is always the longest side of a right triangle;
 * total area is the sum. Deliberately stays within right-triangle-only
 * configurations (no Heron's formula, which the manuscript never
 * teaches) — two curated base shapes (the manuscript's own 6-8-10/
 * 10-24-26, and a second, independent 12-16-20/20-21-29 shape), each
 * scaled by a small random positive integer factor for diversity, same
 * "curated exact set + scale factor" precedent as `similar-triangles.
 * scale-perimeter-area.v1`.
 */

type QuadConfig = { ab: number; bc: number; ac: number; cd: number; da: number };

const BASE_CONFIGS: readonly QuadConfig[] = [
  { ab: 6, bc: 8, ac: 10, cd: 26, da: 24 }, // manuscript's own example
  { ab: 12, bc: 16, ac: 20, cd: 29, da: 21 }, // an independent right-triangle pair (not a multiple of the first)
];

export type CompositeQuadrilateralAreaParams = { ab: number; bc: number; ac: number; cd: number; da: number };

function triangleArea(sideX: number, sideY: number, sideZ: number): number {
  const sides = [sideX, sideY, sideZ].sort((a, b) => a - b);
  return 0.5 * sides[0] * sides[1];
}

function totalArea(params: CompositeQuadrilateralAreaParams): number {
  return triangleArea(params.ab, params.bc, params.ac) + triangleArea(params.ac, params.cd, params.da);
}

function isRightTriangle(sideX: number, sideY: number, sideZ: number): boolean {
  const sides = [sideX, sideY, sideZ].sort((a, b) => a - b);
  return Math.abs(sides[0] ** 2 + sides[1] ** 2 - sides[2] ** 2) < 1e-6;
}

function buildCandidate(rng: Rng): CompositeQuadrilateralAreaParams {
  const base = pick(rng, BASE_CONFIGS);
  const k = randInt(rng, 1, 4);
  return { ab: base.ab * k, bc: base.bc * k, ac: base.ac * k, cd: base.cd * k, da: base.da * k };
}

function validateParams(params: CompositeQuadrilateralAreaParams): string[] {
  const issues: string[] = [];
  if (![params.ab, params.bc, params.ac, params.cd, params.da].every((v) => v > 0)) issues.push("all five lengths must be positive");
  if (!isRightTriangle(params.ab, params.bc, params.ac)) issues.push("triangle ABC (sides ab, bc, ac) must be a right triangle — this family deliberately never uses Heron's formula");
  if (!isRightTriangle(params.ac, params.cd, params.da)) issues.push("triangle ACD (sides ac, cd, da) must be a right triangle — this family deliberately never uses Heron's formula");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleConstructionCompositeQuadrilateralAreaFamily: ExerciseFamilyDefinition<CompositeQuadrilateralAreaParams, DecimalField> = {
  familyId: "triangle-construction.composite-quadrilateral-area.v1",
  generatorVersion: "triangle-construction-composite-quadrilateral-area-v1",
  supportedLessonCodes: ["HF-MAT-C-18-10"],
  requiredConcepts: ["opdel-firkant-i-trekanter-via-diagonal", "sss-konstruktion-to-cirkler", "trekantens-areal"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): CompositeQuadrilateralAreaParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-construction.composite-quadrilateral-area.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation inline, not a call to this file's own
    // `totalArea`/`triangleArea` helpers — sorts each triple itself and
    // multiplies the two shortest, a genuinely separate code path.
    const sortedABC = [params.ab, params.bc, params.ac].sort((a, b) => a - b);
    const sortedACD = [params.ac, params.cd, params.da].sort((a, b) => a - b);
    const expected = 0.5 * sortedABC[0] * sortedABC[1] + 0.5 * sortedACD[0] * sortedACD[1];
    return verifyByRecomputation(answerKey.expected, expected, 0.01, "triangle-construction.composite-quadrilateral-area.v1");
  },

  buildPromptDa(params) {
    return `En grund ABCD har AB=${formatNumberDa(params.ab)} m, BC=${formatNumberDa(params.bc)} m, CD=${formatNumberDa(params.cd)} m, DA=${formatNumberDa(params.da)} m, og diagonalen AC=${formatNumberDa(params.ac)} m. Find grundens samlede areal. (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(totalArea(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const areaABC = triangleArea(params.ab, params.bc, params.ac);
    const areaACD = triangleArea(params.ac, params.cd, params.da);
    const total = formatNumberDa(Math.round(totalArea(params) * 100) / 100);
    return (
      `Diagonalen AC deler grunden i to trekanter. I trekant ABC er siderne ${formatNumberDa(params.ab)}, ${formatNumberDa(params.bc)} og ${formatNumberDa(params.ac)} — den længste (${formatNumberDa(Math.max(params.ab, params.bc, params.ac))}) er hypotenusen, så arealet er ½·${formatNumberDa(Math.min(params.ab, params.bc))}·${formatNumberDa([params.ab, params.bc, params.ac].sort((a, b) => a - b)[1])} = ${formatNumberDa(Math.round(areaABC * 100) / 100)} m². ` +
      `I trekant ACD er siderne ${formatNumberDa(params.ac)}, ${formatNumberDa(params.cd)} og ${formatNumberDa(params.da)}, og på samme måde er arealet ${formatNumberDa(Math.round(areaACD * 100) / 100)} m². ` +
      `Grundens samlede areal er summen: ${formatNumberDa(Math.round(areaABC * 100) / 100)} + ${formatNumberDa(Math.round(areaACD * 100) / 100)} = ${total} m².`
    );
  },

  buildHintsDa() {
    return [
      "Diagonalen deler firkanten i to trekanter — begge er her retvinklede.",
      "I en retvinklet trekant er arealet ½ gange de to korteste sider (kateterne), fordi den længste side altid er hypotenusen.",
    ];
  },

  boundaryParams() {
    return [
      { ab: 6, bc: 8, ac: 10, cd: 26, da: 24 }, // manuscript's own example: areal=144
      { ab: 12, bc: 16, ac: 20, cd: 29, da: 21 }, // the second base shape, unscaled
    ];
  },
};
