import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * right-triangle.practical-application.v1 — HF-MAT-C-16-07 ("Praktiske
 * anvendelser af Pythagoras"). A DEDICATED family (not a reuse of
 * HF-MAT-C-16-04/16-05's own abstract a/b/c families) — the manuscript's
 * own point here is TRANSLATING a real scenario into a triangle, the
 * same "real-world framing earns its own family" precedent chapter 15's
 * `similar-triangles.shadow-height.v1` already established. Two
 * templates straight from the manuscript's own two worked examples:
 * "ladder" (hypotenuse+one leg known, find the other leg) and
 * "diagonal" (both legs known, find the hypotenuse).
 */

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [9, 12, 15],
];

type Ladder = { template: "ladder"; ladderLength: number; groundDistance: number };
type Diagonal = { template: "diagonal"; width: number; length: number };
export type PracticalApplicationParams = Ladder | Diagonal;

function expectedValue(params: PracticalApplicationParams): number {
  if (params.template === "ladder") return Math.sqrt(params.ladderLength * params.ladderLength - params.groundDistance * params.groundDistance);
  return Math.sqrt(params.width * params.width + params.length * params.length);
}

function buildLadder(rng: Rng): Ladder {
  if (rng() < 0.5) {
    const triple = pick(rng, TRIPLES);
    const groundDistance = rng() < 0.5 ? triple[0] : triple[1];
    return { template: "ladder", ladderLength: triple[2], groundDistance };
  }
  const groundDistance = randInt(rng, 2, 10);
  const ladderLength = groundDistance + randInt(rng, 2, 12);
  return { template: "ladder", ladderLength, groundDistance };
}

function buildDiagonal(rng: Rng): Diagonal {
  if (rng() < 0.5) {
    const triple = pick(rng, TRIPLES);
    const [width, length] = rng() < 0.5 ? [triple[0], triple[1]] : [triple[1], triple[0]];
    return { template: "diagonal", width, length };
  }
  return { template: "diagonal", width: randInt(rng, 20, 200), length: randInt(rng, 20, 200) };
}

function buildCandidate(rng: Rng): PracticalApplicationParams {
  return rng() < 0.5 ? buildLadder(rng) : buildDiagonal(rng);
}

function validateParams(params: PracticalApplicationParams): string[] {
  const issues: string[] = [];
  if (params.template === "ladder") {
    if (!(params.groundDistance > 0)) issues.push("groundDistance must be positive");
    if (!(params.ladderLength > params.groundDistance)) issues.push("ladderLength (hypotenuse) must be strictly greater than groundDistance");
  } else {
    if (!(params.width > 0)) issues.push("width must be positive");
    if (!(params.length > 0)) issues.push("length must be positive");
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const rightTrianglePracticalApplicationFamily: ExerciseFamilyDefinition<PracticalApplicationParams, DecimalField> = {
  familyId: "right-triangle.practical-application.v1",
  generatorVersion: "right-triangle-practical-application-v1",
  supportedLessonCodes: ["HF-MAT-C-16-07"],
  requiredConcepts: ["pythagoras-praktisk-model"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PracticalApplicationParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("right-triangle.practical-application.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expression =
      params.template === "ladder" ? `\\sqrt{${params.ladderLength}^{2}-${params.groundDistance}^{2}}` : `\\sqrt{${params.width}^{2}+${params.length}^{2}}`;
    return verifyNumericExpressionValue(expression, answerKey.expected, 0.015);
  },

  buildPromptDa(params) {
    if (params.template === "ladder") {
      return `En stige på ${formatNumberDa(params.ladderLength)} m står op ad en lodret væg, med den nederste ende ${formatNumberDa(params.groundDistance)} m fra væggen. Hvor højt op ad væggen når stigen? (afrund til 2 decimaler)`;
    }
    return `En rektangulær plade er ${formatNumberDa(params.width)} cm bred og ${formatNumberDa(params.length)} cm lang. Hvad er pladens diagonal? (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(expectedValue(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const value = expectedValue(params);
    const sign = Number.isInteger(value) ? "=" : "≈";
    const expected = formatNumberDa(Math.round(value * 100) / 100);
    if (params.template === "ladder") {
      const cc = params.ladderLength * params.ladderLength;
      const bb = params.groundDistance * params.groundDistance;
      return `Stigen, gulvet og væggen danner en retvinklet trekant med stigen som hypotenuse. h = √(${params.ladderLength}²−${params.groundDistance}²) = √(${cc}−${bb}) = √${cc - bb} ${sign} ${expected} m.`;
    }
    const ww = params.width * params.width;
    const ll = params.length * params.length;
    return `Pladens to sider er kateterne i en retvinklet trekant, hvor diagonalen er hypotenusen. d = √(${params.width}²+${params.length}²) = √(${ww}+${ll}) = √${ww + ll} ${sign} ${expected} cm.`;
  },

  buildHintsDa(params) {
    if (params.template === "ladder") return ["Stigen er hypotenusen, gulvafstanden er den ene katete — den søgte højde er den anden katete."];
    return ["Pladens to sider er kateterne — diagonalen er hypotenusen."];
  },

  boundaryParams() {
    return [
      { template: "ladder", ladderLength: 5, groundDistance: 3 }, // manuscript: h=4
      { template: "diagonal", width: 80, length: 150 }, // manuscript: diagonal=170
      { template: "ladder", ladderLength: 10, groundDistance: 8 }, // manuscript's own "prøv selv" (6,8,10)
    ];
  },
};
