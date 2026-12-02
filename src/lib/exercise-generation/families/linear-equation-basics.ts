import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * Two HF-MAT-C-05 families sharing this file:
 * linear-equation.identify-solution.v1 (05-01, "Hvad er en ligning?")
 * and linear-equation.recognize-form.v1 (05-02, "Hvad er en
 * førstegradsligning?"). Chapter 05's remaining lessons (recall: only
 * HF-MAT-C-05-06 had a registered family before this pass — the directive's
 * own explicit "has been postponed across several implementation rounds").
 *
 * Named exactly to match what each lesson's own `lesson-contexts/*.ts`
 * file already declared as its `compatibleFamilyIds` entry (written in
 * an earlier pass, before either family existed) — caught by this
 * file's own DB-level verify script, which found both lessons reporting
 * "not_approved" even after a real approval, because `pickApprovedFamily`
 * never found a family whose own id matched what the context expected.
 */

// ---------------------------------------------------------------------------
// linear-equation.identify-solution.v1 — HF-MAT-C-05-01: x + a = b (or x - a = b)
// ---------------------------------------------------------------------------

export type IdentifySolutionParams = { a: number; sign: 1 | -1; b: number };

function buildIdentifySolutionCandidate(rng: Rng): IdentifySolutionParams {
  const sign = pick(rng, [1, -1] as const);
  const a = randInt(rng, 2, 12);
  // x solution can legitimately be negative, per the manuscript's own
  // explicit "en løsning må godt være negativ" — b drawn freely, not
  // constrained to keep x positive.
  const b = randInt(rng, -10, 20);
  return { a, sign, b };
}

function validateIdentifySolutionParams(params: IdentifySolutionParams): string[] {
  return params.a <= 0 ? ["a must be positive"] : [];
}

function identifySolutionValue(params: IdentifySolutionParams): number {
  return params.b - params.sign * params.a;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const linearEquationIdentifySolutionFamily: ExerciseFamilyDefinition<IdentifySolutionParams, DecimalField> = {
  familyId: "linear-equation.identify-solution.v1",
  generatorVersion: "linear-equation-basics-v1",
  supportedLessonCodes: ["HF-MAT-C-05-01"],
  requiredConcepts: ["ligning-vs-udtryk", "venstre-og-hoejre-side", "loesning-ved-balance"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IdentifySolutionParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildIdentifySolutionCandidate(rng);
      if (validateIdentifySolutionParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.identify-solution.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateIdentifySolutionParams,

  referenceCheck(params, answerKey) {
    return verifyEquationBySubstitution(`x+(${params.sign * params.a})=${params.b}`, "x", answerKey.expected);
  },

  buildPromptDa(params) {
    const op = params.sign === 1 ? "+" : "−";
    return `Løs ligningen: x ${op} ${params.a} = ${params.b}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: identifySolutionValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const op = params.sign === 1 ? "+" : "−";
    const inverseOp = params.sign === 1 ? "trækker" : "lægger";
    const x = identifySolutionValue(params);
    return `For at få x alene skal vi ophæve "${op} ${params.a}". Vi ${inverseOp} ${params.a} ${params.sign === 1 ? "fra" : "til"} begge sider: x ${op} ${params.a} ${params.sign === 1 ? "−" : "+"} ${params.a} = ${params.b} ${params.sign === 1 ? "−" : "+"} ${params.a}, så x = ${x}. Kontrol: ${x} ${op} ${params.a} = ${params.b}.`;
  },

  buildHintsDa(params) {
    return [`Find den modsatte regneoperation til "${params.sign === 1 ? "+" : "−"} ${params.a}", og brug den på begge sider af ligningen.`];
  },
};

// ---------------------------------------------------------------------------
// linear-equation.identify-coefficients.v1 — HF-MAT-C-05-02: identify a/b/c
// in the standard form ax + b = c, scoped to an equation ALREADY in that
// form (collecting x-on-both-sides into standard form is 05-07's own job,
// documented scope limit — not duplicated here).
// ---------------------------------------------------------------------------

export type IdentifyCoefficientsParams = { a: number; b: number; c: number; question: "a" | "b" | "c" };

function buildIdentifyCoefficientsCandidate(rng: Rng): IdentifyCoefficientsParams {
  const a = pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
  const b = pick(rng, [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]);
  const x = randInt(rng, -8, 8);
  const c = a * x + b;
  const question = pick(rng, ["a", "b", "c"] as const);
  return { a, b, c, question };
}

function validateIdentifyCoefficientsParams(params: IdentifyCoefficientsParams): string[] {
  return params.a === 0 ? ["a must not be 0 — that is the entire point of the standard form"] : [];
}

function formatSignedTerm(n: number): string {
  return n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`;
}

const questionTextDa: Record<IdentifyCoefficientsParams["question"], string> = {
  a: "Hvad er koefficienten a (tallet, x er ganget med)?",
  b: "Hvad er det konstante led b på venstre side?",
  c: "Hvad står der på højre side (c)?",
};

export const linearEquationRecognizeFormFamily: ExerciseFamilyDefinition<IdentifyCoefficientsParams, DecimalField> = {
  familyId: "linear-equation.recognize-form.v1",
  generatorVersion: "linear-equation-basics-v1",
  supportedLessonCodes: ["HF-MAT-C-05-02"],
  requiredConcepts: ["foerstegradsligningens-standardform", "koefficient-forskellig-fra-nul"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IdentifyCoefficientsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildIdentifyCoefficientsCandidate(rng);
      if (validateIdentifyCoefficientsParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.recognize-form.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateIdentifyCoefficientsParams,

  noIndependentCheckNeeded: "the answer key is a direct echo of params[question] (a/b/c already in standard form) — reading off a coefficient has no derived value to independently re-check",

  buildPromptDa(params) {
    return `Ligningen ${params.a}x ${formatSignedTerm(params.b)} = ${params.c} har standardformen ax + b = c. ${questionTextDa[params.question]}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params[params.question], decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    return `I ax + b = c svarer ${params.a}x ${formatSignedTerm(params.b)} = ${params.c} til a = ${params.a}, b = ${params.b}, c = ${params.c}.`;
  },

  buildHintsDa() {
    return ["Sammenlign ligningen led for led med den generelle form ax + b = c — a står ved x, b er det konstante led på samme side, c er tallet på den anden side."];
  },
};
