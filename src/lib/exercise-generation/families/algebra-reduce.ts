import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatPolynomial, formatSignedTerm, formatLeadingTerm, formatVariableCoefficient } from "./algebra-format";
import { verifyExpressionEquivalence } from "../quality/reference-checks";

/**
 * algebra-basics.combine-like-terms.v1 — HF-MAT-C-04-03 ("Reduktion af
 * algebraiske udtryk"). Generates two groups of like terms (an x² pair,
 * half the time, plus always an x pair and a constant pair) and asks the
 * student to reduce — matching the manuscript's own
 * "2x²+5x−3x²+x−4 = −x²+6x−4" shape. The answer is a genuine algebraic
 * expression, so this is the first family in this codebase to use
 * `ExpressionField` (symbolic equivalence via the existing compute-engine
 * grader, already production-proven by the OLDER static-content
 * pipeline's own `structured_task` kind — reused unchanged here, not
 * rebuilt) instead of a numeric answer key.
 */

export type CombineLikeTermsParams = {
  quadraticA: number | null;
  quadraticB: number | null;
  linearA: number;
  linearB: number;
  constantA: number;
  constantB: number;
};

function buildCandidate(rng: Rng): CombineLikeTermsParams {
  const includeQuadratic = rng() < 0.5;
  return {
    quadraticA: includeQuadratic ? randInt(rng, 1, 5) : null,
    quadraticB: includeQuadratic ? pick(rng, [-4, -3, -2, -1, 1, 2, 3, 4]) : null,
    linearA: pick(rng, [-7, -5, -3, -2, 2, 3, 5, 7]),
    linearB: pick(rng, [-6, -4, -3, -1, 1, 3, 4, 6]),
    constantA: pick(rng, [-9, -6, -4, -2, 2, 4, 6, 9]),
    constantB: pick(rng, [-8, -5, -3, -1, 1, 3, 5, 8]),
  };
}

function validateParams(params: CombineLikeTermsParams): string[] {
  const issues: string[] = [];
  const hasQuadratic = params.quadraticA !== null && params.quadraticB !== null;
  const linearSum = params.linearA + params.linearB;
  const constantSum = params.constantA + params.constantB;
  const quadraticSum = hasQuadratic ? params.quadraticA! + params.quadraticB! : 0;
  if (quadraticSum === 0 && linearSum === 0 && constantSum === 0) issues.push("reduced expression would be entirely 0");
  return issues;
}

function promptExpression(params: CombineLikeTermsParams): string {
  const hasQuadratic = params.quadraticA !== null && params.quadraticB !== null;
  const quadraticPart = hasQuadratic
    ? `${formatVariableCoefficient(params.quadraticA!, true)}x^2${formatVariableCoefficient(params.quadraticB!, false)}x^2`
    : "";
  const linearPart = `${formatVariableCoefficient(params.linearA, !hasQuadratic)}x`;
  const constantPart = formatSignedTerm(params.constantA);
  const linearPartB = `${formatVariableCoefficient(params.linearB, false)}x`;
  const constantPartB = formatSignedTerm(params.constantB);
  return `${quadraticPart}${linearPart}${constantPart}${linearPartB}${constantPartB}`;
}

function reducedExpression(params: CombineLikeTermsParams): string {
  const quadraticSum = params.quadraticA !== null && params.quadraticB !== null ? params.quadraticA + params.quadraticB : 0;
  return formatPolynomial(quadraticSum, params.linearA + params.linearB, params.constantA + params.constantB);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const algebraCombineLikeTermsFamily: ExerciseFamilyDefinition<CombineLikeTermsParams, ExpressionField> = {
  familyId: "algebra-basics.combine-like-terms.v1",
  generatorVersion: "algebra-reduce-v1",
  supportedLessonCodes: ["HF-MAT-C-04-03"],
  requiredConcepts: ["ens-led", "reduktion"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): CombineLikeTermsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("algebra-basics.combine-like-terms.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  buildPromptDa(params) {
    return `Reducér udtrykket: ${promptExpression(params)}`;
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: reducedExpression(params) };
  },

  buildExplanationDa(params) {
    const hasQuadratic = params.quadraticA !== null && params.quadraticB !== null;
    // x^2 (caret), not the x² unicode superscript, to match
    // formatPolynomial's own convention in the "Samlet: ..." sentence
    // this leads into — a Claude Code educational review caught the two
    // notations mixed within one explanation.
    const quadraticNote = hasQuadratic
      ? `Saml x^2-leddene: ${formatVariableCoefficient(params.quadraticA!, true)}x^2${formatVariableCoefficient(params.quadraticB!, false)}x^2 = ${formatVariableCoefficient(params.quadraticA! + params.quadraticB!, true)}x^2. `
      : "";
    return `${quadraticNote}Saml x-leddene: ${formatVariableCoefficient(params.linearA, true)}x${formatVariableCoefficient(params.linearB, false)}x = ${formatVariableCoefficient(params.linearA + params.linearB, true)}x. Saml konstanterne: ${formatLeadingTerm(params.constantA)}${formatSignedTerm(params.constantB)} = ${formatLeadingTerm(params.constantA + params.constantB)}. Samlet: ${reducedExpression(params)}.`;
  },

  buildHintsDa() {
    return ["Kun led med samme bogstav i samme potens kan samles — læg koefficienterne sammen og behold bogstavdelen."];
  },

  // Independent of this family's own hand-written "sum the coefficients"
  // logic: verifies, via the general compute-engine numeric-sampling
  // equivalence check (the SAME engine that grades a student's own
  // submission), that the original unreduced expression really is
  // algebraically equivalent to the claimed reduced form.
  referenceCheck(params, answerKey) {
    return verifyExpressionEquivalence(promptExpression(params), answerKey.expected);
  },
};
