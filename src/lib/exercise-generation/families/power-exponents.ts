import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { RationalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { makeFraction, reduceFraction } from "@/lib/math/fraction";

/**
 * power-exponents.zero-negative.v1 — HF-MAT-C-03-03 ("Nulte og negative
 * eksponenter"). Generates a^0 (always 1) or a^(−n) (the reciprocal of
 * a^n), including occasional negative bases so the exercise exercises
 * the manuscript's own point that a negative exponent's sign does NOT
 * make the result negative — the base's own sign and the exponent's
 * parity do. The result is a `RationalField` (value equivalence — any
 * correct equivalent fraction or decimal is accepted; this lesson is
 * about computing the right VALUE, not about lowest-terms reduction,
 * unlike chapter 02's fraction-simplify.reduce.v1).
 *
 * `magnitude` is drawn only from {2, 4, 5, 8} — bases whose powers' prime
 * factorization is only 2s and 5s, so every generated value terminates
 * cleanly in decimal (matches the manuscript's own base-2/base-5
 * examples). A base like 3 or 6 would generate a genuinely repeating
 * decimal (e.g. 1/216 = 0,0046296296…) that a real student typing a
 * rounded decimal could never exactly match against `RationalField`'s
 * strict cross-multiplication grading — caught by this family's own test
 * suite before it reached students, not a hypothetical concern.
 */

export type PowerExponentsParams = { base: number; exponent: number };

function buildCandidate(rng: Rng): PowerExponentsParams {
  const magnitude = pick(rng, [2, 4, 5, 8] as const);
  const base = pick(rng, [magnitude, -magnitude]);
  const exponent = pick(rng, [0, -1, -2, -3, -4]);
  return { base, exponent };
}

function computeValue(params: PowerExponentsParams) {
  if (params.exponent === 0) return { n: 1, d: 1 };
  const basePower = Math.pow(params.base, Math.abs(params.exponent));
  return reduceFraction(makeFraction(1, basePower));
}

function validateParams(params: PowerExponentsParams): string[] {
  const issues: string[] = [];
  if (params.base === 0) issues.push("base must not be zero");
  if (Math.abs(params.base) < 2) issues.push("base magnitude must be at least 2");
  if (Math.abs(params.exponent) > 4) issues.push("exponent magnitude too large for a reasonable exercise");
  return issues;
}

function formatSigned(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const powerExponentsZeroNegativeFamily: ExerciseFamilyDefinition<PowerExponentsParams, RationalField> = {
  familyId: "power-exponents.zero-negative.v1",
  generatorVersion: "power-exponents-v1",
  supportedLessonCodes: ["HF-MAT-C-03-03"],
  requiredConcepts: ["nulte-eksponent", "negativ-eksponent", "reciprok-vaerdi"],
  initialStage: "answer",

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PowerExponentsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("power-exponents.zero-negative.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  buildPromptDa(params) {
    return `Beregn: ${formatSigned(params.base)}^${formatSigned(params.exponent)}`;
  },

  buildAnswerKey(params): RationalField {
    const value = computeValue(params);
    return { kind: "rational", numerator: value.n, denominator: value.d };
  },

  buildExplanationDa(params) {
    const value = computeValue(params);
    if (params.exponent === 0) {
      return `Et grundtal forskelligt fra 0 opløftet i 0 giver altid 1: ${formatSigned(params.base)}^0 = 1.`;
    }
    const positivePower = Math.pow(params.base, Math.abs(params.exponent));
    return `En negativ eksponent svarer til den reciprokke værdi: ${formatSigned(params.base)}^${formatSigned(params.exponent)} = 1/${formatSigned(params.base)}^${Math.abs(params.exponent)} = 1/${positivePower} = ${value.n}/${value.d}.`;
  },

  buildHintsDa(params) {
    if (params.exponent === 0) return ["a^0 = 1, for ethvert grundtal a forskelligt fra 0."];
    return ["Udregn først den positive potens, og tag derefter den reciprokke (omvendte) værdi."];
  },
};
