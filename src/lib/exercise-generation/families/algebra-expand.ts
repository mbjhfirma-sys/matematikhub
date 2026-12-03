import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatPolynomial, formatSignedTerm, formatLeadingTerm, formatVariableCoefficient } from "./algebra-format";
import { verifyExpressionEquivalence } from "../quality/reference-checks";

/**
 * Three HF-MAT-C-04 "expanding" families sharing this file —
 * algebra-expand.distribute.v1 (04-04), .negative-sign.v1 (04-05), and
 * .binomial-product.v1 (04-06) — all `ExpressionField`-graded, like
 * algebra-reduce.ts's combine-like-terms. `GeneratedExpressionExercise`
 * (one MathLive `math-field` input) serves all four ExpressionField
 * families in this chapter.
 */

// ---------------------------------------------------------------------------
// algebra-expand.distribute.v1 — HF-MAT-C-04-04: factor(bx + c)
// ---------------------------------------------------------------------------

export type DistributeParams = { factor: number; b: number; c: number };

function buildDistributeCandidate(rng: Rng): DistributeParams {
  return {
    factor: pick(rng, [-5, -4, -3, -2, 2, 3, 4, 5]),
    b: randInt(rng, 1, 3),
    c: pick(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]),
  };
}

function validateDistributeParams(params: DistributeParams): string[] {
  const issues: string[] = [];
  if (params.factor === 0) issues.push("factor must not be 0");
  if (params.b < 1) issues.push("b must be at least 1");
  if (params.c === 0) issues.push("c must not be 0");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const algebraDistributeFamily: ExerciseFamilyDefinition<DistributeParams, ExpressionField> = {
  familyId: "algebra-expand.distribute.v1",
  generatorVersion: "algebra-expand-v1",
  supportedLessonCodes: ["HF-MAT-C-04-04"],
  requiredConcepts: ["distributiv-lov", "multiplikation-ind-i-parentes"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): DistributeParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildDistributeCandidate(rng);
      if (validateDistributeParams(candidate).length === 0) return candidate;
    }
    throw new Error("algebra-expand.distribute.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateDistributeParams,

  referenceCheck(params, answerKey) {
    const original = `${params.factor}*(${params.b}*x+(${params.c}))`;
    return verifyExpressionEquivalence(original, answerKey.expected);
  },

  buildPromptDa(params) {
    const bx = params.b === 1 ? "x" : `${params.b}x`;
    return `Gang parentesen ud og reducér: ${params.factor}(${bx}${formatSignedTerm(params.c)})`;
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: formatPolynomial(0, params.factor * params.b, params.factor * params.c) };
  },

  buildExplanationDa(params) {
    const bx = params.b === 1 ? "x" : `${params.b}x`;
    return `Gang ${params.factor} med hvert led i parentesen: ${params.factor}·${bx} = ${formatLeadingTerm(params.factor * params.b)}x, og ${params.factor}·(${params.c}) = ${formatLeadingTerm(params.factor * params.c)}. Samlet: ${formatPolynomial(0, params.factor * params.b, params.factor * params.c)}.`;
  },

  buildHintsDa(params) {
    return [`Gang ${params.factor} ind på hvert led i parentesen for sig, og pas på fortegnet når faktoren er negativ.`];
  },
};

// ---------------------------------------------------------------------------
// algebra-expand.negative-sign.v1 — HF-MAT-C-04-05: Ax − (Bx + C)
// ---------------------------------------------------------------------------

export type NegativeSignParams = { leadingCoefficient: number; innerCoefficient: number; innerConstant: number };

function buildNegativeSignCandidate(rng: Rng): NegativeSignParams {
  return {
    leadingCoefficient: randInt(rng, 2, 9),
    innerCoefficient: randInt(rng, 1, 6),
    innerConstant: pick(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]),
  };
}

function validateNegativeSignParams(params: NegativeSignParams): string[] {
  const issues: string[] = [];
  if (params.leadingCoefficient < 2) issues.push("leadingCoefficient must be at least 2");
  if (params.innerCoefficient < 1) issues.push("innerCoefficient must be at least 1");
  if (params.innerConstant === 0) issues.push("innerConstant must not be 0");
  return issues;
}

export const algebraNegativeSignFamily: ExerciseFamilyDefinition<NegativeSignParams, ExpressionField> = {
  familyId: "algebra-expand.negative-sign.v1",
  generatorVersion: "algebra-expand-v1",
  supportedLessonCodes: ["HF-MAT-C-04-05"],
  requiredConcepts: ["minus-foran-parentes", "fortegnsskift"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): NegativeSignParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildNegativeSignCandidate(rng);
      if (validateNegativeSignParams(candidate).length === 0) return candidate;
    }
    throw new Error("algebra-expand.negative-sign.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateNegativeSignParams,

  referenceCheck(params, answerKey) {
    const original = `${params.leadingCoefficient}*x-(${params.innerCoefficient}*x+(${params.innerConstant}))`;
    return verifyExpressionEquivalence(original, answerKey.expected);
  },

  buildPromptDa(params) {
    const innerX = formatVariableCoefficient(params.innerCoefficient, true);
    return `Ophæv parentesen og reducér: ${params.leadingCoefficient}x − (${innerX}x${formatSignedTerm(params.innerConstant)})`;
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: formatPolynomial(0, params.leadingCoefficient - params.innerCoefficient, -params.innerConstant) };
  },

  buildExplanationDa(params) {
    const innerX = formatVariableCoefficient(params.innerCoefficient, true);
    const flippedX = formatVariableCoefficient(-params.innerCoefficient, false);
    return `Minus foran parentesen betyder, at hvert led i parentesen skifter fortegn: ${params.leadingCoefficient}x${flippedX}x${formatSignedTerm(-params.innerConstant)} = ${formatPolynomial(0, params.leadingCoefficient - params.innerCoefficient, -params.innerConstant)}. (Udtrykket i parentesen var ${innerX}x${formatSignedTerm(params.innerConstant)}.)`;
  },

  buildHintsDa() {
    return ["Minus direkte foran en parentes skifter fortegn på HVERT led i parentesen, også et led der allerede har minus."];
  },
};

// ---------------------------------------------------------------------------
// algebra-expand.binomial-product.v1 — HF-MAT-C-04-06: (x+q)(x+s)
// ---------------------------------------------------------------------------

export type BinomialProductParams = { q: number; s: number };

function buildBinomialProductCandidate(rng: Rng): BinomialProductParams {
  return { q: pick(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]), s: pick(rng, [-6, -5, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6]) };
}

function validateBinomialProductParams(params: BinomialProductParams): string[] {
  const issues: string[] = [];
  if (params.q === 0 || params.s === 0) issues.push("q and s must not be 0");
  return issues;
}

export const algebraBinomialProductFamily: ExerciseFamilyDefinition<BinomialProductParams, ExpressionField> = {
  familyId: "algebra-expand.binomial-product.v1",
  generatorVersion: "algebra-expand-v1",
  supportedLessonCodes: ["HF-MAT-C-04-06"],
  requiredConcepts: ["multiplikation-af-parenteser", "arealmodel"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): BinomialProductParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildBinomialProductCandidate(rng);
      if (validateBinomialProductParams(candidate).length === 0) return candidate;
    }
    throw new Error("algebra-expand.binomial-product.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateBinomialProductParams,

  referenceCheck(params, answerKey) {
    const original = `(x+(${params.q}))*(x+(${params.s}))`;
    return verifyExpressionEquivalence(original, answerKey.expected);
  },

  buildPromptDa(params) {
    return `Gang parenteserne ud og reducér: (x${formatSignedTerm(params.q)})(x${formatSignedTerm(params.s)})`;
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: formatPolynomial(1, params.q + params.s, params.q * params.s) };
  },

  buildExplanationDa(params) {
    // formatPolynomial's "x^2" is the deliberate machine-parseable form
    // used for grading (see its own doc comment) — but shown verbatim in
    // this prose explanation it visibly clashed with the "x²" superscript
    // used earlier in the SAME sentence (buildExplanationDa's output is
    // rendered as plain text, never as LaTeX, so both forms appear
    // literally). Displayed here as "x²" for internal consistency; the
    // answer key itself (buildAnswerKey, above) is untouched.
    const expanded = formatPolynomial(1, params.q + params.s, params.q * params.s).replace("x^2", "x²");
    // formatLeadingTerm is for a bare constant and never drops a
    // magnitude-1 digit — using it for a variable's coefficient produced
    // "1x"/"−1x" instead of "x"/"−x" whenever q or s was ±1 (a real,
    // reachable case: both are drawn from [-6..-1, 1..6]).
    // formatVariableCoefficient is the helper actually meant for this.
    return `Gang hvert led i den første parentes med hvert led i den anden: x·x=x², x·(${params.s})=${formatVariableCoefficient(params.s, true)}x, (${params.q})·x=${formatVariableCoefficient(params.q, true)}x, (${params.q})·(${params.s})=${params.q * params.s}. Saml ens led: ${expanded}.`;
  },

  buildHintsDa() {
    return ["Gang hvert led i den første parentes med hvert led i den anden parentes — det giver fire produkter. Saml til sidst ens led."];
  },
};
