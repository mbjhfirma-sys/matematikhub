import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * exponential-function.initial-value-from-point.v1 — HF-MAT-C-11-10
 * ("Beregning af begyndelsesværdien"). The formula b=y1/a^x1 is
 * mathematically IDENTICAL to `interest-formula.find-starting-capital.
 * v1`'s own K0=K/(1+r)^n (since b=K0, a=1+r), but that family's prompt
 * is hardwired to a banking/rente framing; this lesson's own manuscript
 * states a directly as a bare factor (no "rente i procent" framing at
 * all) and uses a generic point-based scenario, including NEGATIVE x1
 * (going backward through a table). New family, same proven division
 * method. `generateParams` retries until y1 is an exact integer, the
 * same bounded-retry discipline every family here uses, rather than
 * ever rounding a non-integer result.
 */

const MAX_GENERATION_ATTEMPTS = 40;

export type ExponentialInitialValueParams = { a: number; x1: number; y1: number; b: number };

const CURATED_FACTORS = [2, 3, 0.5, 1.5] as const;

function buildCandidate(rng: Rng): ExponentialInitialValueParams {
  const a = pick(rng, CURATED_FACTORS);
  let x1 = randInt(rng, -3, 3);
  if (x1 === 0) x1 = 1;
  const b = randInt(rng, 2, 50);
  const y1 = b * Math.pow(a, x1);
  return { a, x1, y1, b };
}

function validateParams(params: ExponentialInitialValueParams): string[] {
  const issues: string[] = [];
  if (params.a <= 0) issues.push("a must be positive");
  if (params.x1 === 0) issues.push("x1 must be nonzero — otherwise b is trivially y1 itself, not a back-substitution");
  if (params.b <= 0) issues.push("b must be positive");
  if (!Number.isInteger(params.y1)) issues.push("y1 must be an exact integer for a readable prompt");
  const expectedY1 = params.b * Math.pow(params.a, params.x1);
  if (Math.abs(params.y1 - expectedY1) > 1e-6 * Math.max(1, Math.abs(expectedY1))) issues.push("y1 must equal b*a^x1, within floating-point tolerance");
  if (params.y1 > 2000) issues.push("y1 kept to a readable size");
  return issues;
}

function formatFactorDa(a: number): string {
  return a.toString().replace(".", ",");
}

export const exponentialFunctionInitialValueFamily: ExerciseFamilyDefinition<ExponentialInitialValueParams, DecimalField> = {
  familyId: "exponential-function.initial-value-from-point.v1",
  generatorVersion: "exponential-function-initial-value-v1",
  supportedLessonCodes: ["HF-MAT-C-11-10"],
  requiredConcepts: ["b-lig-y1-over-a-i-x1"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialInitialValueParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.initial-value-from-point.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Exponent must be `{}`-braced for the compute-engine LaTeX parser —
  // `^${params.x1}` bare fails to parse whenever x1 is negative.
  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.y1}/(${params.a}^{${params.x1}})`, answerKey.expected, 1e-6);
  },

  buildPromptDa(params) {
    return `En eksponentiel funktion har fremskrivningsfaktoren a = ${formatFactorDa(params.a)} og går gennem punktet (${params.x1}, ${params.y1}). Bestem begyndelsesværdien b.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.b, decimalPlaces: 2, absoluteTolerance: 1e-6 };
  },

  buildExplanationDa(params) {
    const aPowX1 = Math.pow(params.a, params.x1);
    return `Indsæt punktet i f(x) = b·a^x: ${params.y1} = b·${formatFactorDa(params.a)}^${params.x1} = b·${aPowX1.toFixed(6).replace(".", ",")}. Dividér begge sider med ${aPowX1.toFixed(6).replace(".", ",")}: b = ${params.y1}/${aPowX1.toFixed(6).replace(".", ",")} = ${params.b}.`;
  },

  buildHintsDa(params) {
    return [`Beregn a opløftet i ${params.x1}, og dividér den kendte funktionsværdi ${params.y1} med dette for at finde b.`];
  },

  boundaryParams() {
    return [
      { a: 1.2, x1: 3, y1: 864, b: 500 },
      { a: 0.5, x1: 2, y1: 25, b: 100 },
    ];
  },
};
