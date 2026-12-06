import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-basics.area-and-height.v1 — serves BOTH HF-MAT-C-14-08
 * ("Trekantens areal") and HF-MAT-C-14-09 ("Trekantens højde"). Reuse
 * decision checked concretely, not assumed: 14-09's own worked example
 * ("BC=8, højden AH=3 → areal 12 cm²") is the SAME T=½gh relationship
 * 14-08 already teaches, in the SAME forward direction — a second family
 * would just duplicate this arithmetic under a different name. Two
 * templates, both from 14-08's own manuscript (which already shows the
 * forward calculation AND its "regne baglæns" inverse): "find-area"
 * (g,h -> T) and "find-height" (T,g -> h). Template weighting is biased
 * by which lesson is asking (14-08 leans find-area, 14-09 leans
 * find-height) via `context.catalogueCode`, but both stay reachable from
 * either lesson for diversity.
 */

type FindArea = { template: "find-area"; g: number; h: number };
type FindHeight = { template: "find-height"; areaT: number; g: number };
export type AreaHeightParams = FindArea | FindHeight;

function buildCandidate(rng: Rng, findAreaProbability: number): AreaHeightParams {
  const g = randInt(rng, 3, 20);
  const h = randInt(rng, 3, 20);
  if (rng() < findAreaProbability) return { template: "find-area", g, h };
  return { template: "find-height", areaT: (g * h) / 2, g };
}

function validateParams(params: AreaHeightParams): string[] {
  const issues: string[] = [];
  if (params.template === "find-area") {
    if (!(params.g > 0)) issues.push("g must be positive");
    if (!(params.h > 0)) issues.push("h must be positive");
  } else {
    if (!(params.areaT > 0)) issues.push("areaT must be positive");
    if (!(params.g > 0)) issues.push("g must be positive");
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleBasicsAreaAndHeightFamily: ExerciseFamilyDefinition<AreaHeightParams, DecimalField> = {
  familyId: "triangle-basics.area-and-height.v1",
  generatorVersion: "triangle-basics-area-and-height-v1",
  supportedLessonCodes: ["HF-MAT-C-14-08", "HF-MAT-C-14-09"],
  requiredConcepts: ["trekantens-areal", "trekantens-hoejde"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): AreaHeightParams {
    const findAreaProbability = context.catalogueCode === "HF-MAT-C-14-09" ? 0.3 : 0.7;
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, findAreaProbability);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-basics.area-and-height.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expected = params.template === "find-area" ? (params.g * params.h) / 2 : (2 * params.areaT) / params.g;
    return verifyByRecomputation(answerKey.expected, expected, 1e-9, "triangle-basics.area-and-height.v1");
  },

  buildPromptDa(params) {
    if (params.template === "find-area") {
      return `En trekant har grundlinjen g=${formatNumberDa(params.g)} cm og den tilhørende højde h=${formatNumberDa(params.h)} cm. Hvad er trekantens areal?`;
    }
    return `En trekant har arealet T=${formatNumberDa(params.areaT)} cm² og grundlinjen g=${formatNumberDa(params.g)} cm. Hvad er den tilhørende højde h?`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.template === "find-area") return { kind: "decimal", expected: (params.g * params.h) / 2, decimalPlaces: 1, absoluteTolerance: 0 };
    return { kind: "decimal", expected: (2 * params.areaT) / params.g, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.template === "find-area") {
      const t = (params.g * params.h) / 2;
      return `T = ½·g·h = ½·${params.g}·${params.h} = ${formatNumberDa(t)} cm².`;
    }
    const h = (2 * params.areaT) / params.g;
    return `T = ½·g·h, så h = 2T/g = (2·${formatNumberDa(params.areaT)})/${params.g} = ${formatNumberDa(2 * params.areaT)}/${params.g} = ${formatNumberDa(h)} cm.`;
  },

  buildHintsDa(params) {
    if (params.template === "find-area") return ["Brug formlen T = ½·g·h."];
    return ["Isoler h i formlen T = ½·g·h: h = 2T/g."];
  },

  boundaryParams() {
    return [
      { template: "find-area", g: 8, h: 5 },
      { template: "find-area", g: 6, h: 4 },
      { template: "find-height", areaT: 30, g: 10 },
    ];
  },
};
