import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * linear-equation.one-step-additive.v1 (HF-MAT-C-05-04) and
 * linear-equation.one-step-multiplicative.v1 (HF-MAT-C-05-05) — the two
 * genuinely one-step equation families (one applied operation isolates
 * x), each matching its own manuscript's explicit examples (negative
 * results and negative coefficients both explicitly covered, per each
 * manuscript's own "en løsning må godt være negativ" /
 * "hvad hvis koefficienten foran x er negativ" passages).
 */

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// linear-equation.one-step-additive.v1 — HF-MAT-C-05-04: x + a = b / x - a = b
// ---------------------------------------------------------------------------

export type OneStepAdditiveParams = { sign: 1 | -1; a: number; b: number };

function buildOneStepAdditiveCandidate(rng: Rng): OneStepAdditiveParams {
  return { sign: pick(rng, [1, -1] as const), a: randInt(rng, 2, 15), b: randInt(rng, -15, 25) };
}

export const linearEquationOneStepAdditiveFamily: ExerciseFamilyDefinition<OneStepAdditiveParams, DecimalField> = {
  familyId: "linear-equation.one-step-additive.v1",
  generatorVersion: "linear-equation-onestep-v1",
  supportedLessonCodes: ["HF-MAT-C-05-04"],
  requiredConcepts: ["modsat-regningsart-addition-subtraktion", "negativ-loesning-er-tilladt"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): OneStepAdditiveParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildOneStepAdditiveCandidate(rng);
      if (candidate.a > 0) return candidate;
    }
    throw new Error("linear-equation.one-step-additive.v1: exhausted generation attempts without a valid instance");
  },

  validateParams(params) {
    return params.a <= 0 ? ["a must be positive"] : [];
  },

  referenceCheck(params, answerKey) {
    return verifyEquationBySubstitution(`x+(${params.sign * params.a})=${params.b}`, "x", answerKey.expected);
  },

  buildPromptDa(params) {
    const op = params.sign === 1 ? "+" : "−";
    return `Løs ligningen: x ${op} ${params.a} = ${params.b}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.b - params.sign * params.a, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const op = params.sign === 1 ? "+" : "−";
    const x = params.b - params.sign * params.a;
    const actionDa = params.sign === 1 ? `trækker vi ${params.a} fra` : `lægger vi ${params.a} til`;
    return `Der står "${op} ${params.a}" sammen med x, så ${actionDa} på begge sider: x = ${params.b} ${params.sign === 1 ? "−" : "+"} ${params.a} = ${x}. Kontrol: ${x} ${op} ${params.a} = ${params.b}.`;
  },

  buildHintsDa(params) {
    return [params.sign === 1 ? "Den modsatte regneart til at lægge til er at trække fra." : "Den modsatte regneart til at trække fra er at lægge til."];
  },
};

// ---------------------------------------------------------------------------
// linear-equation.one-step-multiplicative.v1 — HF-MAT-C-05-05: ax = b / x/a = b
// ---------------------------------------------------------------------------

export type OneStepMultiplicativeParams = { form: "times" | "divided"; a: number; x: number };

function buildOneStepMultiplicativeCandidate(rng: Rng): OneStepMultiplicativeParams {
  const form = pick(rng, ["times", "divided"] as const);
  const a = pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
  const x = randInt(rng, -10, 10);
  return { form, a, x };
}

function multiplicativeB(params: OneStepMultiplicativeParams): number {
  return params.form === "times" ? params.a * params.x : params.x / params.a;
}

function validateOneStepMultiplicativeParams(params: OneStepMultiplicativeParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must not be 0");
  if (params.form === "divided" && !Number.isInteger(params.x / params.a)) issues.push("x/a must be a clean integer for a readable 'b'");
  return issues;
}

export const linearEquationOneStepMultiplicativeFamily: ExerciseFamilyDefinition<OneStepMultiplicativeParams, DecimalField> = {
  familyId: "linear-equation.one-step-multiplicative.v1",
  generatorVersion: "linear-equation-onestep-v1",
  supportedLessonCodes: ["HF-MAT-C-05-05"],
  requiredConcepts: ["modsat-regningsart-multiplikation-division", "fortegn-ved-negativ-koefficient"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): OneStepMultiplicativeParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildOneStepMultiplicativeCandidate(rng);
      if (validateOneStepMultiplicativeParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.one-step-multiplicative.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateOneStepMultiplicativeParams,

  referenceCheck(params, answerKey) {
    const b = multiplicativeB(params);
    const lhs = params.form === "times" ? `${params.a}*x` : `x/${params.a}`;
    return verifyEquationBySubstitution(`${lhs}=${b}`, "x", answerKey.expected);
  },

  buildPromptDa(params) {
    const b = multiplicativeB(params);
    return params.form === "times" ? `Løs ligningen: ${params.a}x = ${b}` : `Løs ligningen: x/${params.a} = ${b}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.x, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const b = multiplicativeB(params);
    if (params.form === "times") {
      return `x er ganget med ${params.a}, så vi dividerer begge sider med ${params.a}: x = ${b} ÷ ${params.a} = ${params.x}. Kontrol: ${params.a} · ${params.x} = ${b}.`;
    }
    return `x er divideret med ${params.a}, så vi ganger begge sider med ${params.a}: x = ${b} · ${params.a} = ${params.x}. Kontrol: ${params.x} ÷ ${params.a} = ${b}.`;
  },

  buildHintsDa(params) {
    return [
      params.form === "times"
        ? "Den modsatte regneart til at gange med et tal er at dividere med det samme tal."
        : "Den modsatte regneart til at dividere med et tal er at gange med det samme tal.",
      "Pas på fortegnet, når tallet du ganger eller dividerer med er negativt.",
    ];
  },
};
