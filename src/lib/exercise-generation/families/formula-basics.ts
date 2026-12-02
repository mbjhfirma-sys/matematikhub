import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * Two HF-MAT-C-06 families sharing this file: formula-basics.
 * identify-components.v1 (06-01, "Hvad er en formel?" — substituting
 * into simple formulas) and formula-basics.substitute.v1 (06-02,
 * "Indsættelse i formler" — substituting where a coefficient is a
 * fraction, the lesson's own distinguishing harder case). Both lifted
 * directly from each manuscript's own worked formulas.
 */

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// formula-basics.identify-components.v1 — HF-MAT-C-06-01
// ---------------------------------------------------------------------------

export type FormulaBasicsParams =
  | { template: "rectangle-area"; b: number; h: number }
  | { template: "taxi-price"; startFee: number; perKm: number; km: number };

function buildFormulaBasicsCandidate(rng: Rng): FormulaBasicsParams {
  if (rng() < 0.5) return { template: "rectangle-area", b: randInt(rng, 2, 15), h: randInt(rng, 2, 12) };
  return { template: "taxi-price", startFee: randInt(rng, 10, 40), perKm: randInt(rng, 5, 15), km: randInt(rng, 2, 20) };
}

function formulaBasicsResult(params: FormulaBasicsParams): number {
  return params.template === "rectangle-area" ? params.b * params.h : params.startFee + params.perKm * params.km;
}

export const formulaBasicsIdentifyComponentsFamily: ExerciseFamilyDefinition<FormulaBasicsParams, DecimalField> = {
  familyId: "formula-basics.identify-components.v1",
  generatorVersion: "formula-basics-v1",
  supportedLessonCodes: ["HF-MAT-C-06-01"],
  requiredConcepts: ["formel-som-generel-regel", "bogstaver-repraesenterer-stoerrelser", "indsaettelse-af-kendte-vaerdier"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FormulaBasicsParams {
    // No retry loop needed — every combination of positive integers drawn
    // here is already a valid instance (validateParams always passes).
    return buildFormulaBasicsCandidate(rng);
  },

  validateParams() {
    return [];
  },

  referenceCheck(params, answerKey) {
    const expr = params.template === "rectangle-area" ? `${params.b}*${params.h}` : `${params.startFee}+${params.perKm}*${params.km}`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    if (params.template === "rectangle-area") {
      return `Et rektangel har bredden b = ${params.b} og højden h = ${params.h}. Brug formlen A = b · h til at finde arealet.`;
    }
    return `En taxatur koster P = ${params.startFee} + ${params.perKm} · d kroner, hvor d er antal kilometer. Hvad koster en tur på ${params.km} km?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: formulaBasicsResult(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.template === "rectangle-area") {
      return `Vi indsætter b = ${params.b} og h = ${params.h} i A = b · h: A = ${params.b} · ${params.h} = ${formulaBasicsResult(params)}.`;
    }
    return `Vi indsætter d = ${params.km} i P = ${params.startFee} + ${params.perKm} · d: P = ${params.startFee} + ${params.perKm} · ${params.km} = ${formulaBasicsResult(params)}.`;
  },

  buildHintsDa(params) {
    return [params.template === "rectangle-area" ? "Sæt de kendte værdier ind i formlen, i stedet for bogstaverne, og gang sammen." : "Gang kilometerprisen med antal kilometer, og læg startprisen til."];
  },
};

// ---------------------------------------------------------------------------
// formula-basics.substitute.v1 — HF-MAT-C-06-02: triangle area with a
// fraction coefficient, T = (1/2) · h · g
// ---------------------------------------------------------------------------

export type SubstituteFractionParams = { h: number; g: number };

function buildSubstituteFractionCandidate(rng: Rng): SubstituteFractionParams {
  const h = randInt(rng, 2, 16);
  // g chosen so h*g is even — a clean integer area, matching the
  // manuscript's own "fem gange otte giver fyrre, halvdelen er tyve."
  let g = randInt(rng, 2, 16);
  if ((h * g) % 2 !== 0) g += 1;
  return { h, g };
}

function triangleArea(params: SubstituteFractionParams): number {
  return (params.h * params.g) / 2;
}

export const formulaBasicsSubstituteFamily: ExerciseFamilyDefinition<SubstituteFractionParams, DecimalField> = {
  familyId: "formula-basics.substitute.v1",
  generatorVersion: "formula-basics-v1",
  supportedLessonCodes: ["HF-MAT-C-06-02"],
  requiredConcepts: ["formel-med-brudden-koefficient", "gange-en-halv-er-dividere-med-2"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SubstituteFractionParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildSubstituteFractionCandidate(rng);
      if ((candidate.h * candidate.g) % 2 === 0) return candidate;
    }
    throw new Error("formula-basics.substitute.v1: exhausted generation attempts without a valid instance");
  },

  validateParams(params) {
    return (params.h * params.g) % 2 !== 0 ? ["h*g must be even for a clean integer area"] : [];
  },

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.h}*${params.g})/2`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `En trekant har højden h = ${params.h} cm og grundlinjen g = ${params.g} cm. Brug formlen T = ½ · h · g til at finde arealet (i cm²).`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: triangleArea(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const product = params.h * params.g;
    return `Vi indsætter h = ${params.h} og g = ${params.g}: T = ½ · ${params.h} · ${params.g}. Først ganger vi ${params.h} · ${params.g} = ${product}, og tager derefter halvdelen: ${triangleArea(params)}.`;
  },

  buildHintsDa() {
    return ["At gange med en halv svarer til at dividere med 2 — gang først de to længder sammen, og tag derefter halvdelen."];
  },
};
