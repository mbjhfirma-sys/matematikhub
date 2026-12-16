import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { gcd, parseFractionInput, reduceFraction, type ExactFractionAnswerKey } from "@/lib/math/fraction";
import { verifyExactFraction } from "../quality/reference-checks";

/**
 * fraction-simplify.reduce.v1 — HF-MAT-C-02-02 ("Forkortelse og
 * forlængelse af brøker"). Generates an unreduced fraction by taking a
 * coprime base pair and multiplying both terms by a common factor — the
 * exact inverse of what the student must undo. Unlike
 * fraction-meaning.visualize.v1, the EXACT lowest-terms answer is the
 * point of this lesson, so the answer key is `ExactFractionAnswerKey`
 * (term match, not value equivalence) — an equivalent-but-still-unreduced
 * answer must be rejected with feedback saying so, not silently accepted.
 */

export type FractionSimplifyParams = { numerator: number; denominator: number };

function coprimePair(rng: Rng): { n: number; d: number } {
  for (let attempt = 0; attempt < 30; attempt++) {
    const d = randInt(rng, 2, 8);
    const n = randInt(rng, 1, d - 1);
    if (gcd(n, d) === 1) return { n, d };
  }
  return { n: 1, d: 2 }; // practically unreachable, but keeps generateParams total
}

function buildCandidate(rng: Rng): FractionSimplifyParams {
  const base = coprimePair(rng);
  // Factor capped at 4 (max resulting denominator 32) so the fraction-bar
  // visual aid stays legible — a much larger denominator would still
  // grade correctly, but the picture would be too fine-grained to read.
  const factor = randInt(rng, 2, 4);
  return { numerator: base.n * factor, denominator: base.d * factor };
}

function validateParams(params: FractionSimplifyParams): string[] {
  const issues: string[] = [];
  if (params.denominator <= 0) issues.push("denominator must be positive");
  if (params.numerator <= 0) issues.push("numerator must be positive");
  if (issues.length > 0) return issues;
  if (gcd(params.numerator, params.denominator) === 1) issues.push("fraction is already fully reduced — nothing to simplify");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const fractionSimplifyReduceFamily: ExerciseFamilyDefinition<FractionSimplifyParams, ExactFractionAnswerKey> = {
  familyId: "fraction-simplify.reduce.v1",
  generatorVersion: "fraction-simplify-v1",
  supportedLessonCodes: ["HF-MAT-C-02-02"],
  requiredConcepts: ["forkorte-broek", "faelles-divisor"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FractionSimplifyParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-simplify.reduce.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, params.numerator, params.denominator, true);
  },

  buildPromptDa(params) {
    return `Forkort brøken ${params.numerator}/${params.denominator} så meget som muligt.`;
  },

  buildAnswerKey(params): ExactFractionAnswerKey {
    const reduced = reduceFraction({ n: params.numerator, d: params.denominator });
    return { kind: "exact-fraction", numerator: reduced.n, denominator: reduced.d };
  },

  buildExplanationDa(params) {
    const divisor = gcd(params.numerator, params.denominator);
    const reducedNumerator = params.numerator / divisor;
    const reducedDenominator = params.denominator / divisor;
    return `Tæller og nævner har fælles divisor ${divisor}. ${params.numerator}/${params.denominator} = ${reducedNumerator}/${reducedDenominator} (divideret med ${divisor}).`;
  },

  buildHintsDa() {
    return ["Find det største tal, som går op i både tæller og nævner, og dividér begge dele med det."];
  },
};

/**
 * fraction-simplify.extend.v1 — HF-MAT-C-02-02's own OTHER named skill
 * ("forlænge"), closing a real gap: the lesson's own `learningObjective`
 * names both "forkorte og forlænge," and `calculationMethodsTaught` lists
 * "forlænge en brøk til en given nævner" as its own method, but
 * `fraction-simplify.reduce.v1` above only ever asks the student to
 * reduce. Deliberately kept as its own sibling family, not a variant hint
 * on the existing one — "reduce this" and "extend this to a given target"
 * are different operations on different given information (reduce: only
 * the fraction; extend: the fraction AND a target denominator), not two
 * framings of the same question the way identify-part's numerator/
 * denominator variant is.
 */
export type FractionExtendParams = { numerator: number; denominator: number; targetDenominator: number };

function buildExtendCandidate(rng: Rng): FractionExtendParams {
  const d = randInt(rng, 2, 8); // same legible-visual cap buildCandidate above uses
  const n = randInt(rng, 1, d - 1);
  const factor = randInt(rng, 2, 4);
  return { numerator: n, denominator: d, targetDenominator: d * factor };
}

function validateExtendParams(params: FractionExtendParams): string[] {
  const issues: string[] = [];
  if (params.denominator <= 0 || params.targetDenominator <= 0) issues.push("denominators must be positive");
  if (params.numerator <= 0 || params.numerator >= params.denominator) issues.push("numerator must describe a proper fraction");
  if (issues.length > 0) return issues;
  if (params.targetDenominator <= params.denominator) issues.push("targetDenominator must be strictly greater than denominator");
  else if (params.targetDenominator % params.denominator !== 0) issues.push("targetDenominator must be a multiple of denominator");
  return issues;
}

const MAX_EXTEND_GENERATION_ATTEMPTS = 20;

export const fractionSimplifyExtendFamily: ExerciseFamilyDefinition<FractionExtendParams, ExactFractionAnswerKey> = {
  familyId: "fraction-simplify.extend.v1",
  generatorVersion: "fraction-simplify-extend-v1",
  supportedLessonCodes: ["HF-MAT-C-02-02"],
  requiredConcepts: ["forlaenge-broek", "faelles-faktor"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  generateParams(rng: Rng): FractionExtendParams {
    for (let attempt = 0; attempt < MAX_EXTEND_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildExtendCandidate(rng);
      if (validateExtendParams(candidate).length === 0) return candidate;
    }
    throw new Error("fraction-simplify.extend.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateExtendParams,

  referenceCheck(params, answerKey) {
    // Unlike fraction-simplify.reduce.v1, the correct answer here is the
    // deliberately-unreduced extended fraction (e.g. 7/8 → 14/16), so
    // lowest terms must NOT be required — but the claimed denominator must
    // be EXACTLY the given target, not merely any value-equivalent
    // fraction. The value check below cross-multiplies against the
    // ORIGINAL numerator/denominator (not a re-derived scaled numerator
    // using the same factor formula buildAnswerKey already used) so a bug
    // in that formula can't hide from this check (independent review,
    // 2026-12-16: a buildAnswerKey that silently forgot to extend and
    // returned the unchanged 2/5 would have passed the old version of
    // this check, since 2/5 and 6/15 are the same value).
    if (answerKey.denominator !== params.targetDenominator) {
      return { ok: false, detail: `claimed denominator ${answerKey.denominator} is not the required target denominator ${params.targetDenominator}` };
    }
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, params.numerator, params.denominator, false);
  },

  buildPromptDa(params) {
    return `Forlæng brøken ${params.numerator}/${params.denominator}, så nævneren bliver ${params.targetDenominator}.`;
  },

  buildAnswerKey(params): ExactFractionAnswerKey {
    const factor = params.targetDenominator / params.denominator;
    return { kind: "exact-fraction", numerator: params.numerator * factor, denominator: params.targetDenominator };
  },

  buildExplanationDa(params) {
    const factor = params.targetDenominator / params.denominator;
    const scaledNumerator = params.numerator * factor;
    return `Nævneren skal ændres fra ${params.denominator} til ${params.targetDenominator}, altså ganget med ${factor}. Gang tælleren med det samme tal: ${params.numerator}/${params.denominator} = ${scaledNumerator}/${params.targetDenominator}.`;
  },

  buildHintsDa() {
    return ["Find hvor mange gange større den nye nævner er end den gamle, og gang tælleren med det samme tal."];
  },

  // A numerically-correct-but-wrong-denominator submission (most often the
  // unchanged original fraction) grades as incorrect via gradeExactFraction's
  // own generic "ikke forkortet helt endnu" ("not fully reduced yet")
  // message — exactly backwards for a task whose point is extending, not
  // reducing (independent review, 2026-12-16). This fires only for that
  // specific, real mistake, naming the actual target denominator instead.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const parsed = parseFractionInput(String(studentValue));
    if (!parsed) return undefined;
    const [n, d] = parsed;
    if (d === params.targetDenominator) return undefined;
    if (n * params.denominator === params.numerator * d) {
      return `Værdien er rigtig, men nævneren skal være ${params.targetDenominator}, ikke ${d}. Gang både tæller og nævner i ${params.numerator}/${params.denominator} med det samme tal, så nævneren bliver ${params.targetDenominator}.`;
    }
    return undefined;
  },
};
