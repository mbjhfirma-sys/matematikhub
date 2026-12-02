import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * order-of-operations.evaluate.v1 — HF-MAT-C-01-05 ("Regningsarternes
 * hierarki"). Four fixed expression templates rather than a general
 * expression parser/generator — a deliberately bounded candidate space so
 * every instance's correct value can be computed by a short, directly
 * verifiable closed-form formula (no generic expression evaluator to get
 * subtly wrong). All generated numbers stay positive; this lesson's own
 * scope is precedence and parentheses, not sign rules (HF-MAT-C-01-04's
 * job) — matching the manuscript's own examples, which never mix in a
 * negative operand.
 *
 * - variant 1: a + b·c                     (× before +)
 * - variant 2: (a+b)·c                     (parentheses change the order)
 * - variant 3: (a+b)² + d÷e − f·g          (parentheses, a power, and all
 *                                            four operations together —
 *                                            matches the manuscript's own
 *                                            richest worked example)
 * - variant 4: a÷b·c                       (÷ and · share priority and are
 *                                            evaluated left to right)
 */

export type OrderOfOperationsParams =
  | { variant: 1; a: number; b: number; c: number }
  | { variant: 2; a: number; b: number; c: number }
  | { variant: 3; a: number; b: number; d: number; e: number; f: number; g: number }
  | { variant: 4; a: number; b: number; c: number };

function buildCandidate(rng: Rng): OrderOfOperationsParams {
  const variant = pick(rng, [1, 2, 3, 4] as const);

  if (variant === 1) return { variant, a: randInt(rng, 1, 20), b: randInt(rng, 1, 12), c: randInt(rng, 1, 12) };
  if (variant === 2) return { variant, a: randInt(rng, 1, 15), b: randInt(rng, 1, 15), c: randInt(rng, 1, 12) };

  if (variant === 3) {
    const e = randInt(rng, 2, 6);
    const quotient = randInt(rng, 1, 10);
    return {
      variant,
      a: randInt(rng, 1, 10),
      b: randInt(rng, 1, 10),
      d: e * quotient,
      e,
      f: randInt(rng, 1, 10),
      g: randInt(rng, 1, 10),
    };
  }

  // variant 4: a÷b·c, a constructed as a clean multiple of b
  const b = randInt(rng, 2, 9);
  const quotient = randInt(rng, 1, 12);
  return { variant, a: b * quotient, b, c: randInt(rng, 1, 12) };
}

function computeValue(params: OrderOfOperationsParams): number {
  switch (params.variant) {
    case 1:
      return params.a + params.b * params.c;
    case 2:
      return (params.a + params.b) * params.c;
    case 3:
      return (params.a + params.b) ** 2 + params.d / params.e - params.f * params.g;
    case 4:
      return (params.a / params.b) * params.c;
  }
}

function buildPromptExpression(params: OrderOfOperationsParams): string {
  switch (params.variant) {
    case 1:
      return `${params.a} + ${params.b} · ${params.c}`;
    case 2:
      return `(${params.a} + ${params.b}) · ${params.c}`;
    case 3:
      return `(${params.a} + ${params.b})² + ${params.d} ÷ ${params.e} − ${params.f} · ${params.g}`;
    case 4:
      return `${params.a} ÷ ${params.b} · ${params.c}`;
  }
}

function validateParams(params: OrderOfOperationsParams): string[] {
  const issues: string[] = [];
  if (params.variant === 3 && params.d % params.e !== 0) issues.push("variant 3: d must be exactly divisible by e");
  if (params.variant === 4 && params.a % params.b !== 0) issues.push("variant 4: a must be exactly divisible by b");
  return issues;
}

/**
 * The one specific, identifiable mistake this lesson's own point is about:
 * ignoring operator precedence and evaluating strictly left-to-right (or,
 * for variant 4 where ÷ and · are already same-priority, grouping the
 * multiplication first instead of working left-to-right as the lesson
 * teaches). `null` for variant 3 — too many distinct plausible wrong paths
 * through five operators to single one out with confidence; a generic
 * retry message is more honest there than guessing.
 */
function commonPrecedenceMistakeValue(params: OrderOfOperationsParams): number | null {
  switch (params.variant) {
    case 1:
      return (params.a + params.b) * params.c;
    case 2:
      return params.a + params.b * params.c;
    case 3:
      return null;
    case 4:
      return params.a / (params.b * params.c);
  }
}

const MAX_GENERATION_ATTEMPTS = 20;

export const orderOfOperationsEvaluateFamily: ExerciseFamilyDefinition<OrderOfOperationsParams, DecimalField> = {
  familyId: "order-of-operations.evaluate.v1",
  generatorVersion: "order-of-operations-v1",
  supportedLessonCodes: ["HF-MAT-C-01-05"],
  requiredConcepts: ["regnerækkefølge", "parenteser-aendrer-raekkefoelge", "venstre-mod-hoejre-ved-samme-prioritet"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): OrderOfOperationsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("order-of-operations.evaluate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    let expr: string;
    switch (params.variant) {
      case 1:
        expr = `${params.a}+${params.b}*${params.c}`;
        break;
      case 2:
        expr = `(${params.a}+${params.b})*${params.c}`;
        break;
      case 3:
        expr = `(${params.a}+${params.b})^{2}+${params.d}/${params.e}-${params.f}*${params.g}`;
        break;
      case 4:
        expr = `${params.a}/${params.b}*${params.c}`;
        break;
    }
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `Udregn, i den rigtige rækkefølge: ${buildPromptExpression(params)}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = computeValue(params);
    switch (params.variant) {
      case 1:
        return `Multiplikation kommer før addition. Først ${params.b} · ${params.c} = ${params.b * params.c}, derefter ${params.a} + ${params.b * params.c} = ${value}.`;
      case 2:
        return `Parentesen regnes først: ${params.a} + ${params.b} = ${params.a + params.b}. Derefter ganges med ${params.c}: ${params.a + params.b} · ${params.c} = ${value}.`;
      case 3: {
        const sq = (params.a + params.b) ** 2;
        const div = params.d / params.e;
        const mul = params.f * params.g;
        return `Først parentesen: ${params.a}+${params.b}=${params.a + params.b}, så potensen: ${params.a + params.b}²=${sq}. Derefter ${params.d}÷${params.e}=${div} og ${params.f}·${params.g}=${mul}. Til sidst fra venstre mod højre: ${sq} + ${div} − ${mul} = ${value}.`;
      }
      case 4:
        return `÷ og · har samme prioritet og regnes fra venstre mod højre: ${params.a} ÷ ${params.b} = ${params.a / params.b}, derefter · ${params.c} = ${value}.`;
    }
  },

  buildHintsDa(params) {
    if (params.variant === 2) return ["Parentesen skal regnes først, uanset hvad der står udenfor."];
    if (params.variant === 3) return ["Regn i rækkefølgen: parentes, så potens, så ÷ og ·, og til sidst + og − fra venstre mod højre."];
    if (params.variant === 4) return ["÷ og · har samme prioritet — regn dem i den rækkefølge de står, fra venstre mod højre."];
    return ["Multiplikation regnes før addition, selv uden parentes."];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    const commonMistake = commonPrecedenceMistakeValue(params);
    if (commonMistake === null) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num) || Math.abs(num - commonMistake) > 1e-9) return undefined;
    if (params.variant === 4) {
      return "Det ligner, du har ganget de to sidste tal sammen først. ÷ og · har samme prioritet og skal regnes fra venstre mod højre, i den rækkefølge de står.";
    }
    return "Det ligner, du har regnet fra venstre mod højre uden at tage højde for regningsarternes hierarki (eller parentesen). Multiplikation/division regnes før addition/subtraktion.";
  },
};
