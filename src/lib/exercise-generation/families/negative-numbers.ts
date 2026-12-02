import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * negative-numbers.sign-rules.v1 — HF-MAT-C-01-04 ("Regning med negative
 * tal"). Unlike HF-MAT-C-01-03's family, this lesson's whole point is the
 * sign rule for multiplication/division (ens fortegn giver plus,
 * forskellige fortegn giver minus) — so, unlike the previous lesson,
 * negative × negative and negative ÷ negative are the IN-SCOPE case here,
 * not excluded.
 *
 * Four templates, matching the manuscript's own four teaching points:
 * "add_neg" (a + (−b)), "sub_neg" (a − (−b), the "double sign" case the
 * manuscript spends real time contrasting with add_neg), "mul" and "div"
 * (any sign combination, since that is exactly this lesson's scope).
 */

type Template = "add_neg" | "sub_neg" | "mul" | "div";
const TEMPLATES: readonly Template[] = ["add_neg", "sub_neg", "mul", "div"];

export type NegativeNumbersParams =
  | { template: "add_neg"; a: number; b: number } // a + (−b), b > 0
  | { template: "sub_neg"; a: number; b: number } // a − (−b), b > 0
  | { template: "mul"; a: number; b: number }
  | { template: "div"; a: number; b: number };

function buildCandidate(rng: Rng): NegativeNumbersParams {
  const template = pick(rng, TEMPLATES);

  if (template === "add_neg" || template === "sub_neg") {
    const a = randInt(rng, -15, 15);
    const b = randInt(rng, 1, 15); // the magnitude that gets a negative sign in the expression
    return { template, a, b };
  }

  if (template === "mul") {
    const magA = randInt(rng, 2, 12);
    const magB = randInt(rng, 2, 12);
    const a = rng() < 0.5 ? -magA : magA;
    const b = rng() < 0.5 ? -magB : magB;
    return { template, a, b };
  }

  // div: construct from a clean integer quotient, any sign combination.
  const divisorMag = randInt(rng, 2, 12);
  const quotientMag = randInt(rng, 1, 12);
  const b = rng() < 0.5 ? -divisorMag : divisorMag;
  const quotient = rng() < 0.5 ? -quotientMag : quotientMag;
  const a = quotient * b;
  return { template, a, b };
}

function computeValue(params: NegativeNumbersParams): number {
  switch (params.template) {
    case "add_neg":
      return params.a + -params.b;
    case "sub_neg":
      return params.a - -params.b;
    case "mul":
      return params.a * params.b;
    case "div":
      return params.a / params.b;
  }
}

function validateParams(params: NegativeNumbersParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.a) || !Number.isInteger(params.b)) issues.push("a and b must be whole numbers");
  if ((params.template === "add_neg" || params.template === "sub_neg") && params.b <= 0) {
    issues.push("b must be positive for add_neg/sub_neg (its own sign is applied by the template)");
  }
  if (params.template === "div" && params.b === 0) issues.push("division by zero");
  if (issues.length > 0) return issues;
  const value = computeValue(params);
  if (params.template === "div" && !Number.isInteger(value)) issues.push("division does not produce a whole number");
  return issues;
}

function formatSigned(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

function buildPromptDa(params: NegativeNumbersParams): string {
  switch (params.template) {
    case "add_neg":
      return `Udregn: ${formatSigned(params.a)} + (${-params.b})`;
    case "sub_neg":
      return `Udregn: ${formatSigned(params.a)} − (${-params.b})`;
    case "mul":
      return `Udregn: ${formatSigned(params.a)} · ${formatSigned(params.b)}`;
    case "div":
      return `Udregn: ${formatSigned(params.a)} ÷ ${formatSigned(params.b)}`;
  }
}

const MAX_GENERATION_ATTEMPTS = 20;

export const negativeNumbersSignRulesFamily: ExerciseFamilyDefinition<NegativeNumbersParams, DecimalField> = {
  familyId: "negative-numbers.sign-rules.v1",
  generatorVersion: "negative-numbers-v1",
  supportedLessonCodes: ["HF-MAT-C-01-04"],
  requiredConcepts: ["fortegnsregel-multiplikation-division", "dobbelt-fortegn-ved-subtraktion"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): NegativeNumbersParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("negative-numbers.sign-rules.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,
  buildPromptDa,

  referenceCheck(params, answerKey) {
    const { template, a, b } = params;
    let expr: string;
    switch (template) {
      case "add_neg":
        expr = `(${a})+(${-b})`;
        break;
      case "sub_neg":
        expr = `(${a})-(${-b})`;
        break;
      case "mul":
        expr = `(${a})*(${b})`;
        break;
      case "div":
        expr = `(${a})/(${b})`;
        break;
    }
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: computeValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const value = computeValue(params);
    switch (params.template) {
      case "add_neg":
        return `At lægge et negativt tal til svarer til at trække det positive tal fra: ${formatSigned(params.a)} + (${-params.b}) = ${params.a} − ${params.b} = ${value}.`;
      case "sub_neg":
        return `At trække et negativt tal fra er det modsatte af at lægge det til: ${formatSigned(params.a)} − (${-params.b}) = ${params.a} + ${params.b} = ${value}.`;
      case "mul": {
        const sameSign = Math.sign(params.a) === Math.sign(params.b);
        return `Fortegnsreglen: ${sameSign ? "ens fortegn giver et positivt resultat" : "forskellige fortegn giver et negativt resultat"}. ${formatSigned(params.a)} · ${formatSigned(params.b)} = ${value}.`;
      }
      case "div": {
        const sameSign = Math.sign(params.a) === Math.sign(params.b);
        return `Fortegnsreglen gælder også for division: ${sameSign ? "ens fortegn giver et positivt resultat" : "forskellige fortegn giver et negativt resultat"}. ${formatSigned(params.a)} ÷ ${formatSigned(params.b)} = ${value}.`;
      }
    }
  },

  buildHintsDa(params) {
    if (params.template === "add_neg") return ["At lægge et negativt tal til svarer til at trække det positive tal fra."];
    if (params.template === "sub_neg") return ["At trække et negativt tal fra svarer til at lægge det positive tal til."];
    return ["Ens fortegn (begge plus eller begge minus) giver et positivt resultat. Forskellige fortegn giver et negativt resultat."];
  },
};
