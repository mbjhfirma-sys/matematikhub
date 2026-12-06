import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * quadrilateral-basics.area.v1 — HF-MAT-C-14-14 ("Areal af parallelogram
 * og trapez"). Two templates, both straight from the manuscript's own
 * worked examples: parallelogram (A=h·g) and trapezoid (A=½·h·(a+b)).
 * The parallelogram template always includes a decorative, UNUSED slant
 * side (`slantSide`) — the manuscript explicitly names using it instead
 * of the real perpendicular height as the typical mistake ("den skrå
 * side på fem centimeter skal vi altså ikke gange med otte"), so
 * `buildMisconceptionFeedbackDa` recognizes exactly that slip.
 */

type Parallelogram = { template: "parallelogram"; g: number; h: number; slantSide: number };
type Trapezoid = { template: "trapezoid"; a: number; b: number; h: number };
export type QuadrilateralAreaParams = Parallelogram | Trapezoid;

function buildCandidate(rng: Rng): QuadrilateralAreaParams {
  if (rng() < 0.5) {
    const g = randInt(rng, 4, 16);
    const h = randInt(rng, 3, 12);
    let slantSide = randInt(rng, 3, 12);
    if (slantSide === h) slantSide = h + 1;
    return { template: "parallelogram", g, h, slantSide };
  }
  const a = randInt(rng, 4, 16);
  let b = randInt(rng, 3, 15);
  if (b === a) b = a + 1;
  const h = randInt(rng, 2, 10);
  return { template: "trapezoid", a, b, h };
}

function validateParams(params: QuadrilateralAreaParams): string[] {
  const issues: string[] = [];
  if (params.template === "parallelogram") {
    if (!(params.g > 0 && params.h > 0 && params.slantSide > 0)) issues.push("g, h and slantSide must all be positive");
  } else {
    if (!(params.a > 0 && params.b > 0 && params.h > 0)) issues.push("a, b and h must all be positive");
  }
  return issues;
}

function computeArea(params: QuadrilateralAreaParams): number {
  return params.template === "parallelogram" ? params.g * params.h : 0.5 * params.h * (params.a + params.b);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const quadrilateralBasicsAreaFamily: ExerciseFamilyDefinition<QuadrilateralAreaParams, DecimalField> = {
  familyId: "quadrilateral-basics.area.v1",
  generatorVersion: "quadrilateral-basics-area-v1",
  supportedLessonCodes: ["HF-MAT-C-14-14"],
  requiredConcepts: ["parallelogrammets-areal", "trapezets-areal"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): QuadrilateralAreaParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("quadrilateral-basics.area.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, computeArea(params), 1e-9, "quadrilateral-basics.area.v1");
  },

  buildPromptDa(params) {
    if (params.template === "parallelogram") {
      return `Et parallelogram har grundlinjen g=${formatNumberDa(params.g)} cm, den skrå side ${formatNumberDa(params.slantSide)} cm, og den vinkelrette højde h=${formatNumberDa(params.h)} cm. Hvad er parallelogrammets areal?`;
    }
    return `Et trapez har de to parallelle sider a=${formatNumberDa(params.a)} cm og b=${formatNumberDa(params.b)} cm, og den vinkelrette højde h=${formatNumberDa(params.h)} cm. Hvad er trapezets areal?`;
  },

  buildAnswerKey(params): DecimalField {
    const area = computeArea(params);
    return { kind: "decimal", expected: area, decimalPlaces: params.template === "parallelogram" ? 0 : 1, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.template === "parallelogram") {
      return `A = h·g = ${params.h}·${params.g} = ${formatNumberDa(params.h * params.g)} cm². Den skrå side (${formatNumberDa(params.slantSide)} cm) bruges IKKE — kun den vinkelrette højde.`;
    }
    const area = 0.5 * params.h * (params.a + params.b);
    return `A = ½·h·(a+b) = ½·${params.h}·(${params.a}+${params.b}) = ½·${params.h}·${params.a + params.b} = ${formatNumberDa(area)} cm².`;
  },

  buildHintsDa(params) {
    if (params.template === "parallelogram") return ["Brug A = h·g — kun den vinkelrette højde, ikke den skrå side."];
    return ["Brug A = ½·h·(a+b) — læg de to parallelle sider sammen, før du ganger med højden."];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "parallelogram" || typeof studentValue !== "number") return undefined;
    const usedSlantSide = params.slantSide * params.g;
    if (Math.abs(studentValue - usedSlantSide) < 0.5 && Math.abs(usedSlantSide - params.g * params.h) > 0.5) {
      return `Det ser ud, som om du har brugt den skrå side (${formatNumberDa(params.slantSide)} cm) i stedet for den vinkelrette højde (${formatNumberDa(params.h)} cm) — arealformlen skal bruge grundlinjen gange den VINKELRETTE højde, A = h·g.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "parallelogram", g: 8, h: 4, slantSide: 5 },
      { template: "trapezoid", a: 10, b: 6, h: 4 },
      { template: "trapezoid", a: 4, b: 8, h: 3 },
    ];
  },
};
