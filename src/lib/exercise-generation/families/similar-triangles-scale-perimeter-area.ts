import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * similar-triangles.scale-perimeter-area.v1 — HF-MAT-C-15-06
 * ("Skalafaktor, omkreds og areal"). Two independent dimensions: which
 * quantity (perimeter scales by k, area by k²) and which direction
 * (forward: given the original, find the scaled value; backward: given
 * the scaled value, find the original) — all four combinations straight
 * from the manuscript's own explicit k and k² rules.
 */

const NICE_FACTORS = [0.5, 1.5, 2, 2.5, 3, 4] as const;

export type ScalePerimeterAreaParams = { quantity: "perimeter" | "area"; direction: "forward" | "backward"; k: number; givenValue: number };

function power(quantity: "perimeter" | "area"): number {
  return quantity === "area" ? 2 : 1;
}

function expectedValue(params: ScalePerimeterAreaParams): number {
  const factor = params.k ** power(params.quantity);
  return params.direction === "forward" ? params.givenValue * factor : params.givenValue / factor;
}

function buildCandidate(rng: Rng): ScalePerimeterAreaParams {
  return {
    quantity: pick(rng, ["perimeter", "area"] as const),
    direction: pick(rng, ["forward", "backward"] as const),
    k: pick(rng, NICE_FACTORS),
    givenValue: randInt(rng, 4, 60),
  };
}

function validateParams(params: ScalePerimeterAreaParams): string[] {
  const issues: string[] = [];
  if (!(params.k > 0)) issues.push("k must be positive");
  if (!(params.givenValue > 0)) issues.push("givenValue must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const similarTrianglesScalePerimeterAreaFamily: ExerciseFamilyDefinition<ScalePerimeterAreaParams, DecimalField> = {
  familyId: "similar-triangles.scale-perimeter-area.v1",
  generatorVersion: "similar-triangles-scale-perimeter-area-v1",
  supportedLessonCodes: ["HF-MAT-C-15-06"],
  requiredConcepts: ["omkreds-skaleres-med-k", "areal-skaleres-med-k-i-anden"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ScalePerimeterAreaParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("similar-triangles.scale-perimeter-area.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, Math.round(expectedValue(params) * 100) / 100, 0.02, "similar-triangles.scale-perimeter-area.v1");
  },

  buildPromptDa(params) {
    const quantityDa = params.quantity === "perimeter" ? "omkreds" : "areal";
    // Grammatical gender agreement: "omkreds" is common gender (den),
    // "areal" is neuter (det) — "den nye areal" is a genuine Danish
    // grammar error, not a stylistic choice.
    const article = params.quantity === "perimeter" ? "den" : "det";
    const unit = params.quantity === "perimeter" ? "cm" : "cm²";
    const Article = article === "den" ? "Den" : "Det";
    if (params.direction === "forward") {
      return `En trekant skaleres med skalafaktoren k=${formatNumberDa(params.k)}. ${Article} oprindelige ${quantityDa} er ${formatNumberDa(params.givenValue)} ${unit}. Hvad er ${article} nye ${quantityDa}?`;
    }
    return `En trekant skaleres med skalafaktoren k=${formatNumberDa(params.k)}. ${Article} NYE ${quantityDa} er ${formatNumberDa(params.givenValue)} ${unit}. Hvad var ${article} oprindelige ${quantityDa}?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(expectedValue(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const quantityDa = params.quantity === "perimeter" ? "Omkredsen" : "Arealet";
    const factor = params.quantity === "perimeter" ? params.k : Math.round(params.k * params.k * 100) / 100;
    const factorLabel = params.quantity === "perimeter" ? `k=${formatNumberDa(params.k)}` : `k²=${formatNumberDa(factor)}`;
    const expected = formatNumberDa(Math.round(expectedValue(params) * 100) / 100);
    if (params.direction === "forward") {
      return `${quantityDa} skaleres med ${factorLabel}: ${formatNumberDa(params.givenValue)}·${formatNumberDa(factor)} = ${expected}.`;
    }
    return `${quantityDa} skaleres med ${factorLabel}, så den oprindelige værdi findes ved at dividere den nye værdi med ${formatNumberDa(factor)}: ${formatNumberDa(params.givenValue)}/${formatNumberDa(factor)} = ${expected}.`;
  },

  buildHintsDa(params) {
    return [params.quantity === "perimeter" ? "Omkredsen skaleres med k (samme faktor som sidelængderne)." : "Arealet skaleres med k² (fordi både grundlinje og højde ganges med k)."];
  },

  boundaryParams() {
    return [
      { quantity: "perimeter", direction: "forward", k: 2, givenValue: 12 }, // manuscript: 12->24
      { quantity: "area", direction: "forward", k: 2, givenValue: 6 }, // manuscript: 6->24
      { quantity: "area", direction: "forward", k: 0.5, givenValue: 40 }, // manuscript: 40->10
    ];
  },
};
