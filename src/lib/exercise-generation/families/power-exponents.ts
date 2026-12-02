import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { RationalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { makeFraction, reduceFraction, divideFractions, formatFraction } from "@/lib/math/fraction";
import { verifyExactFraction } from "../quality/reference-checks";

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

/**
 * The manuscript's own derivation (educational-quality audit finding,
 * fixed this pass): a descending table — "to i tredje, to i anden, to i
 * første... hver gang jeg sænker eksponenten med én, dividerer vi med 2"
 * — continued past 0 into negative exponents, NOT a stated rule. Walks
 * the magnitude down from exponent 1 to the actual (possibly negative)
 * exponent, dividing by the base's magnitude at each step, exactly
 * mirroring the video's own table. The base's sign is handled separately
 * (`buildExplanationDa` below), matching the manuscript's own explicit
 * point: "Det er grundtallet og potensens almindelige fortegnsregler, der
 * afgør fortegnet, ikke blot om eksponenten er negativ."
 */
function buildPatternDerivation(params: PowerExponentsParams): string {
  const magnitude = Math.abs(params.base);
  const steps = [`${magnitude}^1 = ${magnitude}`];
  let current = makeFraction(magnitude, 1);
  for (let exp = 1; exp > params.exponent; exp--) {
    current = divideFractions(current, makeFraction(magnitude, 1));
    steps.push(`${magnitude}^${exp - 1} = ${formatFraction(current)}`);
  }
  return `Hver gang eksponenten sænkes med 1, dividerer vi med grundtallet ${magnitude}: ${steps.join(", ")}.`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const powerExponentsZeroNegativeFamily: ExerciseFamilyDefinition<PowerExponentsParams, RationalField> = {
  familyId: "power-exponents.zero-negative.v1",
  generatorVersion: "power-exponents-v1",
  supportedLessonCodes: ["HF-MAT-C-03-03"],
  requiredConcepts: ["nulte-eksponent", "negativ-eksponent", "reciprok-vaerdi"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PowerExponentsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("power-exponents.zero-negative.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Raw value recomputed directly via Math.pow (independent of
  // `reduceFraction`'s own sign-normalization logic, where a bug could
  // hide even if the magnitude were right) — value equivalence only,
  // since RationalField here accepts any correct equivalent fraction.
  referenceCheck(params, answerKey) {
    if (params.exponent === 0) return verifyExactFraction(answerKey.numerator, answerKey.denominator, 1, 1, false);
    const rawDenominator = Math.pow(params.base, Math.abs(params.exponent));
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, 1, rawDenominator, false);
  },

  buildPromptDa(params) {
    return `Beregn: ${formatSigned(params.base)}^${formatSigned(params.exponent)}`;
  },

  buildAnswerKey(params): RationalField {
    const value = computeValue(params);
    return { kind: "rational", numerator: value.n, denominator: value.d };
  },

  buildExplanationDa(params) {
    const value = computeValue(params);
    const pattern = buildPatternDerivation(params);
    const resultDa = `${formatSigned(params.base)}^${formatSigned(params.exponent)} = ${formatFraction(value)}`;

    if (params.base > 0) {
      return `${pattern} Derfor er ${resultDa}.`;
    }

    // exponent === 0 is a special case even among negative bases: the
    // reason a^0 = 1 is never "because the exponent is even" (0 isn't
    // "an even number of multiplications" in any meaningful sense — it's
    // the empty product) — it's the separate, unconditional fact that
    // ANY nonzero base to the 0th power is 1. Claude Code educational
    // review caught the general negative-base branch below applying its
    // own "even exponent → positive" reasoning to exponent 0 too, which
    // is numerically correct by coincidence (1 is positive) but teaches
    // the wrong justification — a student could walk away believing
    // "x^0 is positive because 0 is even," which is false for the same
    // reason "x^0 is positive because 0 is odd" would also be false: the
    // parity of the exponent plays no role here at all.
    if (params.exponent === 0) {
      return `${pattern} Et grundtal forskelligt fra 0 giver altid 1, når det opløftes i 0 — det gælder for ethvert fortegn, og har intet at gøre med om en eksponent er lige eller ulige. Derfor er ${resultDa}.`;
    }

    // Negative base, nonzero exponent: the magnitude-based pattern above
    // gives the correct SIZE, but the sign needs its own reasoning — the
    // manuscript's own explicit point that the ordinary sign rules for a
    // power (does the base get multiplied an even or odd number of
    // times), not the exponent's own negativity, decide the sign.
    const positiveExponentMagnitude = Math.abs(params.exponent);
    const signedBasePower = Math.pow(params.base, positiveExponentMagnitude);
    const parity = positiveExponentMagnitude % 2 === 0 ? "lige" : "ulige";
    return (
      `${pattern} Grundtallet er negativt, så fortegnet afhænger af de almindelige fortegnsregler for potenser, ikke af om eksponenten er negativ: ` +
      `${formatSigned(params.base)}^${positiveExponentMagnitude} = ${signedBasePower} (eksponenten ${positiveExponentMagnitude} er ${parity}). ` +
      `Den reciprokke værdi er derfor ${resultDa}.`
    );
  },

  buildHintsDa(params) {
    if (params.base < 0) {
      return [
        "Udregn først den positive potens af grundtallet (med dets eget fortegn), og tag derefter den reciprokke værdi.",
        "Et negativt grundtal giver et positivt resultat ved lige eksponent-størrelse, og et negativt resultat ved ulige — uanset om eksponenten selv er negativ.",
      ];
    }
    if (params.exponent === 0) return ["a^0 = 1, for ethvert grundtal a forskelligt fra 0 — tænk på mønstret: hver gang eksponenten sænkes 1, dividerer du med a."];
    return ["Udregn først den positive potens, og tag derefter den reciprokke (omvendte) værdi."];
  },
};
