import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * power-rules.simplify.v1 — HF-MAT-C-03-02 ("Potensregneregler"). Five
 * closed-form templates, one per rule the manuscript actually names
 * (a^m·a^n, a^m/a^n, (a^m)^n, (a·b)^n, (a/b)^n) — matching
 * `order-of-operations.ts`'s own "fixed templates, not a general
 * evaluator" discipline, so every generated instance's correctness is
 * directly verifiable. The answer is always the single resulting NUMBER
 * (every worked example in this lesson ends in a concrete value, e.g.
 * "2^3·2^2=2^5=32"), not a symbolic exponent expression.
 */

export type PowerRulesParams =
  | { variant: 1; a: number; m: number; n: number }
  | { variant: 2; a: number; m: number; n: number }
  | { variant: 3; a: number; m: number; n: number }
  | { variant: 4; a: number; b: number; n: number }
  | { variant: 5; a: number; b: number; n: number };

function buildCandidate(rng: Rng): PowerRulesParams {
  const variant = randInt(rng, 1, 5) as 1 | 2 | 3 | 4 | 5;
  const a = randInt(rng, 2, 5);
  if (variant === 1) return { variant, a, m: randInt(rng, 1, 3), n: randInt(rng, 1, 3) };
  if (variant === 2) {
    const n = randInt(rng, 1, 2);
    const m = randInt(rng, n + 1, n + 3);
    return { variant, a, m, n };
  }
  if (variant === 3) return { variant, a, m: randInt(rng, 2, 3), n: randInt(rng, 2, 3) };
  const b = randInt(rng, 2, 5);
  const n = randInt(rng, 2, 3);
  if (variant === 4) return { variant, a, b, n };
  // variant 5: (a/b)^n — generated so a is an exact multiple of b.
  const k = randInt(rng, 2, 4);
  return { variant: 5, a: b * k, b, n };
}

function computeValue(params: PowerRulesParams): number {
  switch (params.variant) {
    case 1:
      return Math.pow(params.a, params.m + params.n);
    case 2:
      return Math.pow(params.a, params.m - params.n);
    case 3:
      return Math.pow(params.a, params.m * params.n);
    case 4:
      return Math.pow(params.a * params.b, params.n);
    case 5:
      return Math.pow(params.a / params.b, params.n);
  }
}

function validateParams(params: PowerRulesParams): string[] {
  const issues: string[] = [];
  if (params.variant === 2 && params.m <= params.n) issues.push("variant 2 requires m > n so the resulting exponent stays positive");
  if (params.variant === 5 && params.a % params.b !== 0) issues.push("variant 5 requires a to divide evenly by b");
  if (issues.length > 0) return issues;
  const value = computeValue(params);
  if (!Number.isFinite(value) || Math.abs(value) > 100000) issues.push("result is too large to be a reasonable exercise");
  return issues;
}

function buildExpression(params: PowerRulesParams): string {
  switch (params.variant) {
    case 1:
      return `${params.a}^${params.m} · ${params.a}^${params.n}`;
    case 2:
      return `${params.a}^${params.m} / ${params.a}^${params.n}`;
    case 3:
      return `(${params.a}^${params.m})^${params.n}`;
    case 4:
      return `(${params.a}·${params.b})^${params.n}`;
    case 5:
      return `(${params.a}/${params.b})^${params.n}`;
  }
}

const MAX_GENERATION_ATTEMPTS = 20;

export const powerRulesSimplifyFamily: ExerciseFamilyDefinition<PowerRulesParams, DecimalField> = {
  familyId: "power-rules.simplify.v1",
  generatorVersion: "power-rules-v1",
  supportedLessonCodes: ["HF-MAT-C-03-02"],
  requiredConcepts: ["potensregneregler", "samme-grundtal"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PowerRulesParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("power-rules.simplify.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    let expr: string;
    switch (params.variant) {
      case 1:
        expr = `${params.a}^{${params.m}}*${params.a}^{${params.n}}`;
        break;
      case 2:
        expr = `${params.a}^{${params.m}}/${params.a}^{${params.n}}`;
        break;
      case 3:
        expr = `(${params.a}^{${params.m}})^{${params.n}}`;
        break;
      case 4:
        expr = `(${params.a}*${params.b})^{${params.n}}`;
        break;
      case 5:
        expr = `(${params.a}/${params.b})^{${params.n}}`;
        break;
    }
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-6);
  },

  buildPromptDa(params) {
    return `Beregn: ${buildExpression(params)}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeValue(params), decimalPlaces: 2, absoluteTolerance: 1e-6 };
  },

  buildExplanationDa(params) {
    const value = computeValue(params);
    switch (params.variant) {
      case 1:
        return `Samme grundtal ved multiplikation: læg eksponenterne sammen. ${params.a}^${params.m}·${params.a}^${params.n} = ${params.a}^${params.m + params.n} = ${value}.`;
      case 2:
        return `Samme grundtal ved division: træk eksponenterne fra hinanden. ${params.a}^${params.m}/${params.a}^${params.n} = ${params.a}^${params.m - params.n} = ${value}.`;
      case 3:
        return `En potens i en potens: gang eksponenterne. (${params.a}^${params.m})^${params.n} = ${params.a}^${params.m * params.n} = ${value}.`;
      case 4:
        return `En potens af et produkt fordeles til hver faktor: (${params.a}·${params.b})^${params.n} = ${params.a}^${params.n}·${params.b}^${params.n} = ${value}.`;
      case 5:
        return `En potens af en brøk fordeles til tæller og nævner: (${params.a}/${params.b})^${params.n} = ${params.a}^${params.n}/${params.b}^${params.n} = ${value}.`;
    }
  },

  buildHintsDa(params) {
    if (params.variant === 1) return ["Ved multiplikation af potenser med samme grundtal lægger du eksponenterne sammen."];
    if (params.variant === 2) return ["Ved division af potenser med samme grundtal trækker du eksponenterne fra hinanden."];
    if (params.variant === 3) return ["Ved en potens i en potens ganger du eksponenterne."];
    return ["En potens af et produkt eller en brøk fordeles til hver faktor for sig."];
  },
};
