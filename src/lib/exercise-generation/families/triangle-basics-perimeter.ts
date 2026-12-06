import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-basics.perimeter.v1 — HF-MAT-C-14-07 ("Trekantens omkreds").
 * Two templates, both straight from the manuscript's own two worked
 * examples: "find-perimeter" (O=a+b+c, forward) and "find-missing-side"
 * (omkreds og to sider kendt, find den tredje — O's own inverse).
 */

type FindPerimeter = { template: "find-perimeter"; sideA: number; sideB: number; sideC: number };
type FindMissingSide = { template: "find-missing-side"; perimeter: number; knownSide1: number; knownSide2: number };
export type TrianglePerimeterParams = FindPerimeter | FindMissingSide;

function isValidTriangleSides(a: number, b: number, c: number): boolean {
  const [s0, s1, s2] = [a, b, c].sort((x, y) => x - y);
  return s0 > 0 && s2 < s0 + s1;
}

function buildCandidate(rng: Rng): TrianglePerimeterParams {
  const a = randInt(rng, 3, 20);
  const b = randInt(rng, 3, 20);
  const c = randInt(rng, 3, 20);
  if (rng() < 0.5) return { template: "find-perimeter", sideA: a, sideB: b, sideC: c };
  return { template: "find-missing-side", perimeter: a + b + c, knownSide1: a, knownSide2: b };
}

function validateParams(params: TrianglePerimeterParams): string[] {
  const issues: string[] = [];
  if (params.template === "find-perimeter") {
    if (!isValidTriangleSides(params.sideA, params.sideB, params.sideC)) issues.push(`sides ${params.sideA},${params.sideB},${params.sideC} do not satisfy the triangle inequality`);
  } else {
    const missing = params.perimeter - params.knownSide1 - params.knownSide2;
    if (!isValidTriangleSides(params.knownSide1, params.knownSide2, missing)) {
      issues.push(`knownSide1=${params.knownSide1}, knownSide2=${params.knownSide2}, derived missing side=${missing} do not satisfy the triangle inequality`);
    }
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleBasicsPerimeterFamily: ExerciseFamilyDefinition<TrianglePerimeterParams, DecimalField> = {
  familyId: "triangle-basics.perimeter.v1",
  generatorVersion: "triangle-basics-perimeter-v1",
  supportedLessonCodes: ["HF-MAT-C-14-07"],
  requiredConcepts: ["trekantens-omkreds"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): TrianglePerimeterParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-basics.perimeter.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expected = params.template === "find-perimeter" ? params.sideA + params.sideB + params.sideC : params.perimeter - params.knownSide1 - params.knownSide2;
    return verifyByRecomputation(answerKey.expected, expected, 0, "triangle-basics.perimeter.v1");
  },

  buildPromptDa(params) {
    if (params.template === "find-perimeter") {
      return `En trekant har sidelængderne ${formatNumberDa(params.sideA)} cm, ${formatNumberDa(params.sideB)} cm og ${formatNumberDa(params.sideC)} cm. Hvad er trekantens omkreds?`;
    }
    return `En trekant har en omkreds på ${formatNumberDa(params.perimeter)} cm. To af siderne er ${formatNumberDa(params.knownSide1)} cm og ${formatNumberDa(params.knownSide2)} cm. Hvor lang er den tredje side?`;
  },

  buildAnswerKey(params): DecimalField {
    const expected = params.template === "find-perimeter" ? params.sideA + params.sideB + params.sideC : params.perimeter - params.knownSide1 - params.knownSide2;
    return { kind: "decimal", expected, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.template === "find-perimeter") {
      const o = params.sideA + params.sideB + params.sideC;
      return `Omkredsen er summen af alle tre sider: O = a+b+c = ${params.sideA}+${params.sideB}+${params.sideC} = ${o} cm.`;
    }
    const missing = params.perimeter - params.knownSide1 - params.knownSide2;
    const sumKnown = params.knownSide1 + params.knownSide2;
    return `O = a+b+c, så den ukendte side = O − de to kendte sider = ${params.perimeter} − (${params.knownSide1}+${params.knownSide2}) = ${params.perimeter} − ${sumKnown} = ${missing} cm.`;
  },

  buildHintsDa(params) {
    if (params.template === "find-perimeter") return ["Læg de tre sidelængder sammen: O = a + b + c."];
    return ["Læg de to kendte sider sammen, og træk summen fra den samlede omkreds."];
  },

  boundaryParams() {
    return [
      { template: "find-perimeter", sideA: 5, sideB: 5, sideC: 5 },
      { template: "find-perimeter", sideA: 3, sideB: 4, sideC: 6 },
      { template: "find-missing-side", perimeter: 24, knownSide1: 7, knownSide2: 9 },
    ];
  },
};
