import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.compare-models.v1 — HF-MAT-C-10-18 ("Sammenligning af
 * lineære modeller"). Computationally the same break-even equation
 * `linear-function.intersection-point.v1` already solves, but framed as
 * the lesson's own worked example (two subscriptions, a base fee plus a
 * per-unit rate) and explained with the actual comparison the lesson is
 * about — which model is cheaper before/after the crossing — not just
 * the bare coordinate. Kept as its own family (not an extension of
 * intersection-point.v1) because that word-context framing and the
 * comparison explanation are the genuinely distinct part being tested.
 *
 * Generated with both base fees and both rates positive (a realistic
 * subscription), biased toward retry over an ad-hoc special case: for a
 * crossing to exist at a positive x at all, the model with the lower base
 * fee must have the HIGHER rate (otherwise it never gets caught up to) —
 * a structural fact used directly in buildExplanationDa, not asserted
 * separately.
 */

const MAX_GENERATION_ATTEMPTS = 40;

export type CompareModelsParams = { a1: number; b1: number; a2: number; b2: number; solutionX: number; solutionY: number };

function buildCandidate(rng: Rng): CompareModelsParams {
  const a1 = randInt(rng, 2, 10);
  let a2 = randInt(rng, 2, 10);
  if (a2 === a1) a2 = a1 === 10 ? a1 - 1 : a1 + 1;
  const solutionX = randInt(rng, 2, 15);
  const b1 = randInt(rng, 20, 60);
  const solutionY = a1 * solutionX + b1;
  const b2 = solutionY - a2 * solutionX;
  return { a1, b1, a2, b2, solutionX, solutionY };
}

function validateParams(params: CompareModelsParams): string[] {
  const issues: string[] = [];
  if (params.a1 === params.a2) issues.push("a1 and a2 must differ");
  if (params.a1 <= 0 || params.a2 <= 0) issues.push("both rates must be positive — a realistic per-unit price");
  if (params.b1 <= 0 || params.b2 <= 0) issues.push("both base fees must be positive — a realistic subscription fee");
  if (params.b1 === params.b2) issues.push("b1 and b2 must differ — otherwise the models start identical");
  if (params.solutionX <= 0) issues.push("the break-even point must be at a positive, meaningful x");
  if (params.solutionY !== params.a1 * params.solutionX + params.b1 || params.solutionY !== params.a2 * params.solutionX + params.b2) {
    issues.push("solutionY must match both models exactly at solutionX");
  }
  if (Math.abs(params.solutionY) > 400) issues.push("solutionY kept to a readable size");
  return issues;
}

export const linearFunctionCompareModelsFamily: ExerciseFamilyDefinition<CompareModelsParams, DecimalField> = {
  familyId: "linear-function.compare-models.v1",
  generatorVersion: "linear-function-compare-models-v1",
  supportedLessonCodes: ["HF-MAT-C-10-18"],
  requiredConcepts: ["skaeringspunkt-mellem-to-modeller", "f-x-lig-g-x"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): CompareModelsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.compare-models.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.b2}-(${params.b1}))/(${params.a1}-(${params.a2}))`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `Abonnement A koster ${params.b1} kr. om måneden plus ${params.a1} kr. pr. enhed brugt. Abonnement B koster ${params.b2} kr. om måneden plus ${params.a2} kr. pr. enhed brugt. Ved hvor mange enheder er de to abonnementer lige dyre?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.solutionX, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const cheaperAtStart = params.b1 < params.b2 ? "A" : "B";
    const cheaperAfter = cheaperAtStart === "A" ? "B" : "A";
    return (
      `Sæt priserne lig med hinanden: ${params.a1}x + ${params.b1} = ${params.a2}x + ${params.b2}. Løser man denne ligning, fås x = ${params.solutionX} — ved ${params.solutionX} enheder koster begge abonnementer ${params.solutionY} kr. ` +
      `Abonnement ${cheaperAtStart} har den lavere månedspris og er derfor billigst for FÅ enheder, men har også den højere pris pr. enhed, så det bliver dyrere hurtigere — for FLERE enheder end ${params.solutionX} er abonnement ${cheaperAfter} billigst.`
    );
  },

  buildHintsDa() {
    return ["Sæt de to abonnementers prisudtryk lig med hinanden, og løs den resulterende ligning for x."];
  },

  // A plausible specific slip: flipping the sign by subtracting in the
  // wrong order in only the numerator (or only the denominator) of
  // x=(b2-b1)/(a1-a2) — gives exactly -solutionX. Only reported when that
  // actually differs from the real answer (solutionX ≠ 0).
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (params.solutionX === 0) return undefined;
    if (Math.abs(num - -params.solutionX) < 1e-9) {
      return `Det ligner, du har fået fortegnet forkert et sted i ligningsløsningen — prøv at sætte ${params.a1}x + ${params.b1} = ${params.a2}x + ${params.b2} op igen, og flyt x-leddene over på samme side med samme fortegn hele vejen.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [{ a1: 10, b1: 40, a2: 5, b2: 70, solutionX: 6, solutionY: 100 }];
  },
};
