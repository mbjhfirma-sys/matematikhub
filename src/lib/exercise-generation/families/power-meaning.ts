import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * power-meaning.evaluate.v1 — HF-MAT-C-03-01 ("Hvad er en potens?").
 * Generates a^n for a positive magnitude and small exponent, with THREE
 * sign shapes matching the manuscript's own central point: "(−3)^2 = 9,
 * men −3^2 = −9" — the minus sign belongs to the base only when there's a
 * parenthesis around it. `sign: "bare"` (no parenthesis) always keeps the
 * minus OUTSIDE the power, so the result is always ≤ 0; `"parenthesized"`
 * raises the actual negative base to the power, so the result's sign
 * depends on whether the exponent is even or odd.
 */

export type PowerMeaningParams = { magnitude: number; exponent: number; sign: "positive" | "bare" | "parenthesized" };

function buildCandidate(rng: Rng): PowerMeaningParams {
  const magnitude = randInt(rng, 2, 6);
  const exponent = randInt(rng, 2, 5);
  const sign = pick(rng, ["positive", "bare", "parenthesized"] as const);
  return { magnitude, exponent, sign };
}

function computeValue(params: PowerMeaningParams): number {
  const positivePower = Math.pow(params.magnitude, params.exponent);
  if (params.sign === "positive") return positivePower;
  if (params.sign === "bare") return -positivePower;
  return Math.pow(-params.magnitude, params.exponent);
}

function validateParams(params: PowerMeaningParams): string[] {
  const issues: string[] = [];
  if (params.magnitude < 2) issues.push("magnitude must be at least 2");
  if (params.exponent < 2) issues.push("exponent must be at least 2");
  if (Math.pow(params.magnitude, params.exponent) > 10000) issues.push("result is too large to be a reasonable exercise");
  return issues;
}

function buildExpression(params: PowerMeaningParams): string {
  if (params.sign === "positive") return `${params.magnitude}^${params.exponent}`;
  if (params.sign === "bare") return `-${params.magnitude}^${params.exponent}`;
  return `(-${params.magnitude})^${params.exponent}`;
}

/**
 * The repeated-multiplication expansion — the entire teaching point of
 * this lesson ("a power IS repeated multiplication of the base"). Exported
 * so `GeneratedNumericExercise`'s illustration can show it ALONGSIDE the
 * input, not only inside `buildExplanationDa` after the student has
 * already answered — showing the definition being applied while the
 * student still has to do the arithmetic, not just naming the formula
 * after the fact (master prompt's own "help understand WHY, not just show
 * the final answer"). Both call sites share this one function so the
 * expansion shown before answering and the one shown in the worked
 * solution can never silently disagree.
 */
export function formatExpandedForm(params: PowerMeaningParams): string {
  if (params.sign === "bare") {
    const repeated = Array.from({ length: params.exponent }, () => params.magnitude).join(" · ");
    return `-(${repeated})`;
  }
  if (params.sign === "parenthesized") {
    return Array.from({ length: params.exponent }, () => `(-${params.magnitude})`).join(" · ");
  }
  return Array.from({ length: params.exponent }, () => params.magnitude).join(" · ");
}

const MAX_GENERATION_ATTEMPTS = 20;

export const powerMeaningEvaluateFamily: ExerciseFamilyDefinition<PowerMeaningParams, DecimalField> = {
  familyId: "power-meaning.evaluate.v1",
  generatorVersion: "power-meaning-v1",
  supportedLessonCodes: ["HF-MAT-C-03-01"],
  requiredConcepts: ["grundtal-og-eksponent", "fortegnsregler-for-potenser"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PowerMeaningParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("power-meaning.evaluate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expr =
      params.sign === "positive"
        ? `${params.magnitude}^{${params.exponent}}`
        : params.sign === "bare"
          ? `-${params.magnitude}^{${params.exponent}}`
          : `(-${params.magnitude})^{${params.exponent}}`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `Beregn: ${buildExpression(params)}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = computeValue(params);
    const expanded = formatExpandedForm(params);
    if (params.sign === "bare") {
      return `Uden parentes hører minusset ikke til grundtallet: -${params.magnitude}^${params.exponent} = ${expanded} = ${value}.`;
    }
    if (params.sign === "parenthesized") {
      return `Med parentes hører minusset til grundtallet: (-${params.magnitude})^${params.exponent} = ${expanded} = ${value}.`;
    }
    return `${params.magnitude}^${params.exponent} = ${expanded} = ${value}.`;
  },

  buildHintsDa(params) {
    if (params.sign === "bare") return ["Uden en parentes om det negative tal gælder minusset kun udenom potensen, ikke grundtallet selv."];
    return ["Skriv potensen ud som gentagen multiplikation af grundtallet med sig selv."];
  },

  // The lesson's own central misconception: treating a^n as a*n instead
  // of n-fold repeated multiplication. Only checked for sign "positive" —
  // the "bare"/"parenthesized" variants' own sign handling makes which
  // single wrong formula a student most likely produced genuinely
  // ambiguous, and a wrong guess there would be a fabricated diagnosis.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.sign !== "positive") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const multipliedInstead = params.magnitude * params.exponent;
    if (multipliedInstead === computeValue(params)) return undefined; // never possible to distinguish from the correct answer here
    if (Math.abs(num - multipliedInstead) < 1e-9) {
      return `Det ligner, du har ganget grundtal og eksponent sammen (${params.magnitude} · ${params.exponent} = ${multipliedInstead}) i stedet for at gange grundtallet med sig selv ${params.exponent} gange: ${formatExpandedForm(params)}.`;
    }
    return undefined;
  },
};
