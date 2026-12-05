import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.rate-of-change.v1 — HF-MAT-C-10-12 ("Lineær vækst og
 * tilvækster"). The manuscript's own point is that Δy=a·Δx directly,
 * WITHOUT needing b or either full function value — b is shown in the
 * prompt (a realistic forskrift, not a bare "a=...") specifically so a
 * student who tries to fold b into the computation anyway produces a
 * detectably different, wrong answer.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type RateOfChangeParams = { a: number; b: number; deltaX: number };

function buildCandidate(rng: Rng): RateOfChangeParams {
  let a = randInt(rng, -8, 8);
  if (a === 0) a = 3;
  const b = randInt(rng, -10, 10);
  const deltaX = randInt(rng, 2, 10);
  return { a, b, deltaX };
}

function validateParams(params: RateOfChangeParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.deltaX <= 0) issues.push("deltaX must be positive");
  if (Math.abs(params.a * params.deltaX) > 100) issues.push("deltaY kept small for a readable prompt");
  return issues;
}

function lineLabel(a: number, b: number): string {
  const term = a === 1 ? "x" : a === -1 ? "−x" : `${a}x`;
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

export const linearFunctionRateOfChangeFamily: ExerciseFamilyDefinition<RateOfChangeParams, DecimalField> = {
  familyId: "linear-function.rate-of-change.v1",
  generatorVersion: "linear-function-rate-of-change-v1",
  supportedLessonCodes: ["HF-MAT-C-10-12"],
  requiredConcepts: ["delta-y-lig-a-gange-delta-x", "tilvaekst"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): RateOfChangeParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.rate-of-change.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.a}*${params.deltaX}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `En lineær funktion er givet ved f(x) = ${lineLabel(params.a, params.b)}. Hvor meget ændrer funktionsværdien sig (Δy), når x øges med Δx = ${params.deltaX}?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.a * params.deltaX, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const deltaY = params.a * params.deltaX;
    return `Δy = a·Δx = ${params.a}·${params.deltaX} = ${deltaY}. Begyndelsesværdien b (her ${params.b}) indgår ikke i beregningen — den er med i begge funktionsværdier og forsvinder, når man trækker dem fra hinanden.`;
  },

  buildHintsDa(params) {
    return [`Brug Δy = a·Δx direkte: a = ${params.a}, Δx = ${params.deltaX}. Du behøver ikke b og ikke de fulde funktionsværdier.`];
  },

  // A plausible specific slip: folding b into the change, i.e. computing
  // a·Δx + b (as if evaluating f at a point) instead of just a·Δx. Only
  // reported when that actually gives a different value than the real
  // answer.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const correct = params.a * params.deltaX;
    if (num === correct) return undefined;
    const foldedB = params.a * params.deltaX + params.b;
    if (params.b !== 0 && num === foldedB) {
      return `Det ligner, du har lagt b med i beregningen — b hører ikke med, når du finder ÆNDRINGEN Δy; Δy = a·Δx alene, uden b.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 1, b: 0, deltaX: 2 },
      { a: -1, b: 0, deltaX: 2 },
      { a: 8, b: -10, deltaX: 10 },
    ];
  },
};
