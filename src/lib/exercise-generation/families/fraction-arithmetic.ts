import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { verifyExactFraction } from "../quality/reference-checks";
import {
  addFractions,
  divideFractions,
  formatFraction,
  formatMixedNumber,
  leastCommonDenominator,
  multiplyFractions,
  parseFractionInput,
  reduceFraction,
  subtractFractions,
  type ExactFractionAnswerKey,
  type Fraction,
} from "@/lib/math/fraction";

/**
 * fraction-arithmetic.{addition,subtraction,multiplication,division}.v1 —
 * HF-MAT-C-02-03..06. Four distinct registered families (one per lesson,
 * matching each lesson context's own `compatibleFamilyIds`) sharing one
 * operand shape and generation helper, since the only real difference
 * between them is which exact `Fraction` operation computes the result —
 * the same "one file, several near-identical families" pattern
 * `basic-arithmetic.ts` already uses for its own four operations, just
 * split into separate registered families here because each has its own
 * lesson and its own distinct Danish explanation of *why* the method
 * works (fællesnævner vs. arealmodel vs. "vend om og gang").
 *
 * All four answer keys are `ExactFractionAnswerKey` (lowest-terms term
 * match) — every worked example in these lessons ends in reduced form,
 * and 02-04's own `calculationMethodsTaught` explicitly names "forkorte
 * resultatet hvis muligt" as part of the method being taught, not an
 * optional extra step.
 */

export type FractionBinaryOpParams = { aN: number; aD: number; bN: number; bD: number };

function toFraction(n: number, d: number): Fraction {
  return { n, d };
}

function buildProperOperand(rng: Rng, maxDenominator: number): Fraction {
  const d = randInt(rng, 2, maxDenominator);
  const n = randInt(rng, 1, d - 1);
  return { n, d };
}

function buildAdditionSubtractionCandidate(rng: Rng): FractionBinaryOpParams {
  // ~40% of the time both operands share a denominator (the manuscript's
  // own 1/6+3/6 "ens nævnere" case) — otherwise two independent proper
  // fractions, which is the "forskellige nævnere" case the lesson spends
  // most of its time on.
  if (rng() < 0.4) {
    const d = randInt(rng, 2, 9);
    const aN = randInt(rng, 1, d - 1);
    let bN = randInt(rng, 1, d - 1);
    if (bN === aN) bN = aN === d - 1 ? aN - 1 : aN + 1;
    return { aN, aD: d, bN, bD: d };
  }
  const a = buildProperOperand(rng, 9);
  const b = buildProperOperand(rng, 9);
  return { aN: a.n, aD: a.d, bN: b.n, bD: b.d };
}

function buildMultiplicationCandidate(rng: Rng): FractionBinaryOpParams {
  // ~25% of the time the first operand is a whole number written as a
  // fraction over 1 (the manuscript's own "3 · 2/5" example) — matches
  // `GeneratedFractionExercise`'s display rule (a denominator-1 operand
  // renders without a slash).
  if (rng() < 0.25) {
    const a = randInt(rng, 2, 4);
    const b = buildProperOperand(rng, 8);
    return { aN: a, aD: 1, bN: b.n, bD: b.d };
  }
  const a = buildProperOperand(rng, 8);
  const b = buildProperOperand(rng, 8);
  return { aN: a.n, aD: a.d, bN: b.n, bD: b.d };
}

function buildDivisionCandidate(rng: Rng): FractionBinaryOpParams {
  // ~25% of the time the dividend is a whole number (the manuscript's own
  // "1 ÷ 1/4" example); the divisor is always a proper fraction — dividing
  // by zero is impossible by construction (bN is drawn from [1, bD-1]).
  const b = buildProperOperand(rng, 8);
  if (rng() < 0.25) {
    const a = randInt(rng, 1, 3);
    return { aN: a, aD: 1, bN: b.n, bD: b.d };
  }
  const a = buildProperOperand(rng, 8);
  return { aN: a.n, aD: a.d, bN: b.n, bD: b.d };
}

function validateOperands(params: FractionBinaryOpParams): string[] {
  const issues: string[] = [];
  if (params.aD <= 0 || params.bD <= 0) issues.push("denominators must be positive");
  if (params.bN === 0) issues.push("second operand is zero");
  return issues;
}

// A physical "cut into N pieces" story (a chocolate bar, a cake) reads as
// implausible for an arbitrary prime piece count — the plan's own Review
// Focus names this directly ("not an arbitrary prime denominator").
// Within buildAdditionSubtractionCandidate's 2-9 denominator range, 5 and
// 7 are the awkward ones (2 and 3 are ordinary halves/thirds); 9 is a
// clean 3x3 cut. A generation-time preference only (not added to
// validateParams, which still accepts these denominators as
// mathematically valid) — this filters the SHARED abstract generator's
// output rather than narrowing the generator itself, so
// fraction-arithmetic.addition.v1/subtraction.v1's own already-approved
// distribution stays byte-for-byte unchanged (independent review,
// 2026-12-16).
const AWKWARD_PIECE_COUNTS = new Set([5, 7]);

function hasNicePieceCounts(params: FractionBinaryOpParams): boolean {
  return !AWKWARD_PIECE_COUNTS.has(params.aD) && !AWKWARD_PIECE_COUNTS.has(params.bD);
}

function operandText(n: number, d: number): string {
  return d === 1 ? `${n}` : `${n}/${d}`;
}

function answerKeyFrom(result: Fraction): ExactFractionAnswerKey {
  const reduced = reduceFraction(result);
  return { kind: "exact-fraction", numerator: reduced.n, denominator: reduced.d };
}

function magnitudeNote(result: Fraction): string {
  const reduced = reduceFraction(result);
  return Math.abs(reduced.n) > reduced.d ? ` (= ${formatMixedNumber(reduced)})` : "";
}

/**
 * Every buildExplanationDa below ended its sentence with
 * "rawN/rawD = reducedN/reducedD" unconditionally — redundant and
 * confusing whenever the raw result already happens to be in lowest
 * terms (e.g. "3/7 + 6/7 = 9/7 = 9/7"), which a Claude Code educational
 * review caught across all four operations in this file. Appends the
 * reduced form only when it's actually a different string.
 */
function reducedSuffix(rawN: number, rawD: number, result: Fraction): string {
  const rawFormatted = formatFraction({ n: rawN, d: rawD });
  const reducedFormatted = formatFraction(reduceFraction(result));
  return rawFormatted === reducedFormatted ? "" : ` = ${reducedFormatted}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

function generateWithRetry(rng: Rng, build: (rng: Rng) => FractionBinaryOpParams): FractionBinaryOpParams {
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
    const candidate = build(rng);
    if (validateOperands(candidate).length === 0) return candidate;
  }
  throw new Error("fraction-arithmetic: exhausted generation attempts without a valid instance");
}

export const fractionAdditionFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.addition.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-03"],
  requiredConcepts: ["faellesnaevner", "addition-af-broeker"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams: (rng: Rng, context: ExerciseLessonContext) => generateWithRetry(rng, buildAdditionSubtractionCandidate),
  validateParams: validateOperands,

  // Cross-multiplication sum, written fresh here rather than calling
  // `addFractions` again — independent of a bug shared by both.
  referenceCheck(params, answerKey) {
    const rawN = params.aN * params.bD + params.bN * params.aD;
    const rawD = params.aD * params.bD;
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, rawN, rawD, true);
  },

  buildPromptDa(params) {
    return `Beregn og forkort hvis muligt: ${operandText(params.aN, params.aD)} + ${operandText(params.bN, params.bD)}`;
  },

  buildAnswerKey(params) {
    return answerKeyFrom(addFractions(toFraction(params.aN, params.aD), toFraction(params.bN, params.bD)));
  },

  buildExplanationDa(params) {
    const a = toFraction(params.aN, params.aD);
    const b = toFraction(params.bN, params.bD);
    if (params.aD === params.bD) {
      const sum = addFractions(a, b);
      return `Nævnerne er ens, så du lægger bare tællerne sammen: ${params.aN}/${params.aD} + ${params.bN}/${params.bD} = ${params.aN + params.bN}/${params.aD}${reducedSuffix(params.aN + params.bN, params.aD, sum)}${magnitudeNote(sum)}.`;
    }
    const lcd = leastCommonDenominator(a, b);
    const scaledAN = params.aN * (lcd / params.aD);
    const scaledBN = params.bN * (lcd / params.bD);
    const sum = addFractions(a, b);
    return `Fællesnævner for ${params.aD} og ${params.bD} er ${lcd}. ${params.aN}/${params.aD} = ${scaledAN}/${lcd} og ${params.bN}/${params.bD} = ${scaledBN}/${lcd}. ${scaledAN}/${lcd} + ${scaledBN}/${lcd} = ${scaledAN + scaledBN}/${lcd}${reducedSuffix(scaledAN + scaledBN, lcd, sum)}${magnitudeNote(sum)}.`;
  },

  buildHintsDa() {
    return ["Omskriv begge brøker til samme nævner (fællesnævneren), og læg derefter tællerne sammen."];
  },

  // The classic "add straight across" mistake — only a real misconception
  // when the denominators actually differ (when they're equal, adding
  // numerators straight across IS the correct method, so this can never
  // false-positive on a correct-method answer).
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.aD === params.bD) return undefined;
    const parsed = parseFractionInput(String(studentValue));
    if (!parsed) return undefined;
    const [n, d] = parsed;
    if (n === params.aN + params.bN && d === params.aD + params.bD) {
      return `Det ligner, du har lagt tællere og nævnere sammen hver for sig (${params.aN}+${params.bN} over ${params.aD}+${params.bD}) — det er kun gyldigt når nævnerne allerede er ens. Find fællesnævneren først.`;
    }
    return undefined;
  },
};

/**
 * fraction-arithmetic.addition-chocolate.v1 — same lesson (HF-MAT-C-02-03),
 * same mathematics as `fractionAdditionFamily`, a chocolate-bar framing for
 * round-to-round variety (manuscript: "Fra den første tager jeg ét stykke,
 * og fra den anden tager jeg tre..."). Reuses `fractionAdditionFamily`'s
 * own referenceCheck/buildAnswerKey/buildHintsDa/buildMisconceptionFeedbackDa
 * unchanged — only the prompt/explanation wording differs. The manuscript's
 * own example happens to share a denominator; buildAdditionSubtractionCandidate
 * also draws different denominators ~60% of the time, so the story describes
 * two bars each cut into their own number of pieces rather than assuming
 * they match.
 */
function buildChocolateCandidate(rng: Rng): FractionBinaryOpParams {
  for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
    const candidate = buildAdditionSubtractionCandidate(rng);
    if (validateOperands(candidate).length === 0 && hasNicePieceCounts(candidate)) {
      return candidate;
    }
  }
  throw new Error("fraction-arithmetic.addition-chocolate.v1: exhausted generation attempts without a valid instance");
}

export const fractionAdditionChocolateFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.addition-chocolate.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-03"],
  requiredConcepts: ["faellesnaevner", "addition-af-broeker"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "real_world_application"],

  generateParams: buildChocolateCandidate,
  validateParams: validateOperands,
  referenceCheck: fractionAdditionFamily.referenceCheck,

  buildPromptDa(params) {
    return `Du har to chokoladeplader. Den første er delt i ${params.aD} lige store stykker, og du tager ${params.aN} af dem. Den anden er delt i ${params.bD} lige store stykker, og du tager ${params.bN} af dem. Hvor meget chokolade har du tilsammen, som brøk af én hel plade? Forkort hvis muligt.`;
  },

  buildAnswerKey: fractionAdditionFamily.buildAnswerKey,

  buildExplanationDa(params) {
    const a = toFraction(params.aN, params.aD);
    const b = toFraction(params.bN, params.bD);
    const sum = addFractions(a, b);
    if (params.aD === params.bD) {
      return `Begge plader er delt i lige mange stykker (${params.aD}), så du lægger bare stykkerne sammen: ${params.aN}/${params.aD} + ${params.bN}/${params.bD} = ${params.aN + params.bN}/${params.aD}${reducedSuffix(params.aN + params.bN, params.aD, sum)}${magnitudeNote(sum)} af en hel plade.`;
    }
    const lcd = leastCommonDenominator(a, b);
    const scaledAN = params.aN * (lcd / params.aD);
    const scaledBN = params.bN * (lcd / params.bD);
    return `De to plader er skåret i forskelligt mange stykker, så du skal først gøre stykkerne lige store: fællesnævner for ${params.aD} og ${params.bD} er ${lcd}. ${params.aN}/${params.aD} = ${scaledAN}/${lcd} og ${params.bN}/${params.bD} = ${scaledBN}/${lcd}. Tilsammen har du ${scaledAN}/${lcd} + ${scaledBN}/${lcd} = ${scaledAN + scaledBN}/${lcd}${reducedSuffix(scaledAN + scaledBN, lcd, sum)}${magnitudeNote(sum)} af en hel plade.`;
  },

  buildHintsDa: fractionAdditionFamily.buildHintsDa,
  buildMisconceptionFeedbackDa: fractionAdditionFamily.buildMisconceptionFeedbackDa,
};

export const fractionSubtractionFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.subtraction.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-04"],
  requiredConcepts: ["faellesnaevner", "subtraktion-af-broeker"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams: (rng: Rng, context: ExerciseLessonContext) => generateWithRetry(rng, buildAdditionSubtractionCandidate),
  validateParams: validateOperands,

  referenceCheck(params, answerKey) {
    const rawN = params.aN * params.bD - params.bN * params.aD;
    const rawD = params.aD * params.bD;
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, rawN, rawD, true);
  },

  buildPromptDa(params) {
    return `Beregn og forkort hvis muligt: ${operandText(params.aN, params.aD)} − ${operandText(params.bN, params.bD)}`;
  },

  buildAnswerKey(params) {
    return answerKeyFrom(subtractFractions(toFraction(params.aN, params.aD), toFraction(params.bN, params.bD)));
  },

  buildExplanationDa(params) {
    const a = toFraction(params.aN, params.aD);
    const b = toFraction(params.bN, params.bD);
    const difference = subtractFractions(a, b);
    if (params.aD === params.bD) {
      return `Nævnerne er ens, så du trækker bare tællerne fra hinanden: ${params.aN}/${params.aD} − ${params.bN}/${params.bD} = ${params.aN - params.bN}/${params.aD}${reducedSuffix(params.aN - params.bN, params.aD, difference)}${magnitudeNote(difference)}.`;
    }
    const lcd = leastCommonDenominator(a, b);
    const scaledAN = params.aN * (lcd / params.aD);
    const scaledBN = params.bN * (lcd / params.bD);
    return `Fællesnævner for ${params.aD} og ${params.bD} er ${lcd}. ${params.aN}/${params.aD} = ${scaledAN}/${lcd} og ${params.bN}/${params.bD} = ${scaledBN}/${lcd}. ${scaledAN}/${lcd} − ${scaledBN}/${lcd} = ${scaledAN - scaledBN}/${lcd}${reducedSuffix(scaledAN - scaledBN, lcd, difference)}${magnitudeNote(difference)}.`;
  },

  buildHintsDa() {
    return ["Omskriv begge brøker til samme nævner (fællesnævneren), og træk derefter tællerne fra hinanden."];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.aD === params.bD) return undefined;
    const parsed = parseFractionInput(String(studentValue));
    if (!parsed) return undefined;
    const [n, d] = parsed;
    if (n === params.aN - params.bN && d === params.aD - params.bD) {
      return `Det ligner, du har trukket tællere og nævnere fra hinanden hver for sig (${params.aN}-${params.bN} over ${params.aD}-${params.bD}) — det er kun gyldigt når nævnerne allerede er ens. Find fællesnævneren først.`;
    }
    return undefined;
  },
};

/**
 * fraction-arithmetic.subtraction-cake.v1 — same lesson (HF-MAT-C-02-04),
 * same mathematics as `fractionSubtractionFamily`, a cake framing for
 * round-to-round variety (manuscript: "en kage, som er delt i otte lige
 * store stykker... jeg fjerner to af dem"). When the two operands share a
 * denominator this maps directly onto the manuscript's own single-cake
 * scenario; when they don't (buildAdditionSubtractionCandidate draws
 * different denominators ~60% of the time), the removed amount is framed
 * as a piece from a same-size cake cut into a different number of slices
 * — same resolution Task 2 used for addition's differently-cut bars.
 *
 * Unlike the abstract fractionSubtractionFamily — whose own lesson
 * deliberately teaches that a subtraction can go negative (manuscript
 * worked example: 1/4 − 3/4 = −1/2) — a physical cake can't have more
 * removed from it than it holds, so this family's own generator rejects
 * candidates where the difference would be negative. The abstract sibling
 * still covers the negative-difference concept on its own curated-sequence
 * slots; this one only needs to stay plausible as a real-world story.
 */
// Strictly greater than (not >=): a zero difference means "remove every
// last piece," a trivial, pointless subtraction question that the
// previous >= filter let through ~10% of the time (independent review,
// 2026-12-16) — confirmed by direct sampling, e.g. {aN:6,aD:8,bN:3,bD:4}
// (6/8 = 3/4, the exact same value).
function validateCakeSubtractionParams(params: FractionBinaryOpParams): string[] {
  const issues = validateOperands(params);
  if (issues.length > 0) return issues;
  if (params.aN * params.bD <= params.bN * params.aD) {
    issues.push("difference must be strictly positive — a cake can't have all or more than it holds removed");
  }
  return issues;
}

// Two independent filters are stacked here (non-negative difference AND
// nice piece count), each rejecting roughly half to two-thirds of draws,
// so the combined per-draw success rate is only ~25-30% — MAX_GENERATION_
// ATTEMPTS=20 (tuned for the OTHER families' single, looser filter) measured
// a real ~0.2% exhaustion rate across 5000 seeds (independent review,
// 2026-12-16: this family's own fix for the "remove everything" and
// "awkward piece count" findings introduced this regression). A real
// student hitting a 1-in-450 unhandled generation error is not acceptable;
// a wider budget specific to this stacked-filter generator measured zero
// failures across the same 5000 seeds.
const MAX_CAKE_GENERATION_ATTEMPTS = 100;

function buildCakeSubtractionCandidate(rng: Rng): FractionBinaryOpParams {
  for (let attempt = 0; attempt < MAX_CAKE_GENERATION_ATTEMPTS; attempt++) {
    const candidate = buildAdditionSubtractionCandidate(rng);
    if (validateCakeSubtractionParams(candidate).length === 0 && hasNicePieceCounts(candidate)) {
      return candidate;
    }
  }
  throw new Error("fraction-arithmetic.subtraction-cake.v1: exhausted generation attempts without a valid non-negative instance");
}

export const fractionSubtractionCakeFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.subtraction-cake.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-04"],
  requiredConcepts: ["faellesnaevner", "subtraktion-af-broeker"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "real_world_application"],

  generateParams: buildCakeSubtractionCandidate,
  validateParams: validateCakeSubtractionParams,
  referenceCheck: fractionSubtractionFamily.referenceCheck,

  buildPromptDa(params) {
    if (params.aD === params.bD) {
      return `Du har en kage delt i ${params.aD} lige store stykker, og du har ${params.aN} af dem. Du fjerner ${params.bN} ${params.bN === 1 ? "stykke" : "stykker"}. Hvor meget kage har du tilbage, som brøk af én hel kage? Forkort hvis muligt.`;
    }
    return `Du har en kage delt i ${params.aD} lige store stykker, og du har ${params.aN} af dem. En anden kage af samme størrelse er delt i ${params.bD} lige store stykker. Du fjerner et stykke kage, der svarer til ${params.bN} af de ${params.bD} stykker. Hvor meget kage har du tilbage, som brøk af én hel kage? Forkort hvis muligt.`;
  },

  buildAnswerKey: fractionSubtractionFamily.buildAnswerKey,

  buildExplanationDa(params) {
    const a = toFraction(params.aN, params.aD);
    const b = toFraction(params.bN, params.bD);
    const difference = subtractFractions(a, b);
    if (params.aD === params.bD) {
      return `Stykkerne er allerede lige store (nævneren er ${params.aD}), så du trækker bare stykkerne fra hinanden: ${params.aN}/${params.aD} − ${params.bN}/${params.bD} = ${params.aN - params.bN}/${params.aD}${reducedSuffix(params.aN - params.bN, params.aD, difference)}${magnitudeNote(difference)} af en hel kage.`;
    }
    const lcd = leastCommonDenominator(a, b);
    const scaledAN = params.aN * (lcd / params.aD);
    const scaledBN = params.bN * (lcd / params.bD);
    return `De to kager er skåret i forskelligt mange stykker, så du skal først gøre stykkerne lige store: fællesnævner for ${params.aD} og ${params.bD} er ${lcd}. ${params.aN}/${params.aD} = ${scaledAN}/${lcd} og ${params.bN}/${params.bD} = ${scaledBN}/${lcd}. Tilbage har du ${scaledAN}/${lcd} − ${scaledBN}/${lcd} = ${scaledAN - scaledBN}/${lcd}${reducedSuffix(scaledAN - scaledBN, lcd, difference)}${magnitudeNote(difference)} af en hel kage.`;
  },

  buildHintsDa: fractionSubtractionFamily.buildHintsDa,
  buildMisconceptionFeedbackDa: fractionSubtractionFamily.buildMisconceptionFeedbackDa,
};

export const fractionMultiplicationFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.multiplication.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-05"],
  requiredConcepts: ["multiplikation-af-broeker", "arealmodel"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams: (rng: Rng, context: ExerciseLessonContext) => generateWithRetry(rng, buildMultiplicationCandidate),
  validateParams: validateOperands,

  referenceCheck(params, answerKey) {
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, params.aN * params.bN, params.aD * params.bD, true);
  },

  buildPromptDa(params) {
    return `Beregn og forkort hvis muligt: ${operandText(params.aN, params.aD)} · ${operandText(params.bN, params.bD)}`;
  },

  buildAnswerKey(params) {
    return answerKeyFrom(multiplyFractions(toFraction(params.aN, params.aD), toFraction(params.bN, params.bD)));
  },

  buildExplanationDa(params) {
    const product = multiplyFractions(toFraction(params.aN, params.aD), toFraction(params.bN, params.bD));
    return `Gang tæller med tæller og nævner med nævner: (${params.aN}×${params.bN})/(${params.aD}×${params.bD}) = ${params.aN * params.bN}/${params.aD * params.bD}${reducedSuffix(params.aN * params.bN, params.aD * params.bD, product)}${magnitudeNote(product)}.`;
  },

  buildHintsDa() {
    return ["Gang tællerne med hinanden, og gang nævnerne med hinanden — du behøver ikke en fællesnævner til multiplikation."];
  },

  // The addition-style mistake: finding a common denominator and
  // cross-multiplying numerators, even though multiplication needs
  // neither. Only a real misconception when the denominators actually
  // differ (when aD === bD, aN*bD+bN*aD over aD*bD reduces to the exact
  // same value as the correct product, so it can't be flagged).
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.aD === params.bD) return undefined;
    const parsed = parseFractionInput(String(studentValue));
    if (!parsed) return undefined;
    const [n, d] = parsed;
    const additionStyleN = params.aN * params.bD + params.bN * params.aD;
    const additionStyleD = params.aD * params.bD;
    if (n === additionStyleN && d === additionStyleD) {
      return "Det ligner, du har fundet en fællesnævner og lagt tællerne sammen — det er addition-metoden. Til multiplikation skal du bare gange tæller med tæller og nævner med nævner, uden fællesnævner.";
    }
    return undefined;
  },
};

/**
 * fraction-arithmetic.multiplication-groups.v1 — same lesson
 * (HF-MAT-C-02-05), same mathematics as `fractionMultiplicationFamily`, an
 * area-model-narrating sibling for round-to-round variety. The lesson's
 * own learningObjective names explaining the calculation visually via
 * "arealmodeller" — `FractionVisualAid` already renders `FractionAreaModel`
 * for this lesson's existing family, so this one reuses that exact visual
 * (wired below) and narrates the prompt/explanation directly against it,
 * rather than the abstract family's plain "beregn og forkort" instruction.
 * `buildMultiplicationCandidate` draws a whole-number first operand (aD
 * === 1) ~25% of the time — exactly when `FractionAreaModel` itself
 * degenerates from a grid to repeated bars, and exactly when the "del af
 * det hele" (part of the whole) framing below would be a false promise,
 * since a whole number > 1 times a proper fraction can exceed one whole.
 * buildPromptDa/buildExplanationDa branch on aD === 1 to match: a
 * repeated-groups story there (consistent with the bars visual), the
 * grid/area story otherwise (where both factors are genuine proper
 * fractions, so the product can never exceed either one).
 */
export const fractionMultiplicationGroupsFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.multiplication-groups.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-05"],
  requiredConcepts: ["multiplikation-af-broeker", "arealmodel"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams: (rng: Rng, context: ExerciseLessonContext) => generateWithRetry(rng, buildMultiplicationCandidate),
  validateParams: validateOperands,
  referenceCheck: fractionMultiplicationFamily.referenceCheck,

  buildPromptDa(params) {
    // aD === 1 means the first factor is a whole number > 1 (the only way
    // buildMultiplicationCandidate produces that) — then the product can
    // exceed one whole, so the "del af det hele" (part of the whole)
    // framing below would be a false promise. Use a repeated-groups story
    // instead, matching FractionAreaModel's own degeneration to bars.
    if (params.aD === 1) {
      return `Du har ${params.aN} grupper, og hver gruppe er en del svarende til ${operandText(params.bN, params.bD)} af en hel størrelse — forestil dig gentagne bjælker som i videoen. Hvor meget har du tilsammen? Forkort hvis muligt.`;
    }
    return `Du finder ${operandText(params.aN, params.aD)} af en hel størrelse, og derefter ${operandText(params.bN, params.bD)} af DEN del — forestil dig arealmodellen fra videoen (et rektangel delt i felter). Hvor stor en del af det hele får du til sidst? Forkort hvis muligt.`;
  },

  buildAnswerKey: fractionMultiplicationFamily.buildAnswerKey,

  buildExplanationDa(params) {
    const product = multiplyFractions(toFraction(params.aN, params.aD), toFraction(params.bN, params.bD));
    if (params.aD === 1) {
      return `Du har ${params.aN} grupper af hver ${params.bN}/${params.bD}. Lagt sammen svarer det til at gange tæller med tæller og nævner med nævner: ${params.aN}/1 × ${params.bN}/${params.bD} = ${params.aN * params.bN}/${params.bD}${reducedSuffix(params.aN * params.bN, params.bD, product)}${magnitudeNote(product)}.`;
    }
    // Only reached when both factors are genuine proper fractions (aN<aD,
    // bN<bD), so aN*bN < aD*bD always holds — "N of M fields" never claims
    // more pieces than the grid actually has.
    return `I arealmodellen deles det hele i ${params.aD * params.bD} lige store felter (${params.aD} i den ene retning, ${params.bD} i den anden), og ${params.aN * params.bN} af dem hører til din del (${params.aN} × ${params.bN}). Det svarer til at gange tæller med tæller og nævner med nævner: ${params.aN}/${params.aD} × ${params.bN}/${params.bD} = ${params.aN * params.bN}/${params.aD * params.bD}${reducedSuffix(params.aN * params.bN, params.aD * params.bD, product)}${magnitudeNote(product)}.`;
  },

  buildHintsDa: fractionMultiplicationFamily.buildHintsDa,
  buildMisconceptionFeedbackDa: fractionMultiplicationFamily.buildMisconceptionFeedbackDa,
};

export const fractionDivisionFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.division.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-06"],
  requiredConcepts: ["division-af-broeker", "omvendt-broek"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams: (rng: Rng, context: ExerciseLessonContext) => generateWithRetry(rng, buildDivisionCandidate),
  validateParams: validateOperands,

  referenceCheck(params, answerKey) {
    return verifyExactFraction(answerKey.numerator, answerKey.denominator, params.aN * params.bD, params.aD * params.bN, true);
  },

  buildPromptDa(params) {
    return `Beregn og forkort hvis muligt: ${operandText(params.aN, params.aD)} ÷ ${operandText(params.bN, params.bD)}`;
  },

  buildAnswerKey(params) {
    return answerKeyFrom(divideFractions(toFraction(params.aN, params.aD), toFraction(params.bN, params.bD)));
  },

  buildExplanationDa(params) {
    const quotient = divideFractions(toFraction(params.aN, params.aD), toFraction(params.bN, params.bD));
    return `Behold den første brøk, skift division til multiplikation, og vend den anden brøk om: ${operandText(params.aN, params.aD)} ÷ ${operandText(params.bN, params.bD)} = ${operandText(params.aN, params.aD)} × ${params.bD}/${params.bN} = ${params.aN * params.bD}/${params.aD * params.bN}${reducedSuffix(params.aN * params.bD, params.aD * params.bN, quotient)}${magnitudeNote(quotient)}.`;
  },

  buildHintsDa() {
    return ["Vend den brøk du dividerer MED om (byt tæller og nævner), og gang i stedet for at dividere."];
  },

  // Forgot to flip the second fraction — multiplied straight across as if
  // this were fraction-arithmetic.multiplication.v1 instead. bN != bD by
  // construction (the divisor is always a proper fraction), so this wrong
  // value can never coincide with the real quotient.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const parsed = parseFractionInput(String(studentValue));
    if (!parsed) return undefined;
    const [n, d] = parsed;
    if (n === params.aN * params.bN && d === params.aD * params.bD) {
      return "Det ligner, du har ganget tæller med tæller og nævner med nævner uden at vende den anden brøk om først — ved division skal du vende den brøk, du dividerer MED, og derefter gange.";
    }
    return undefined;
  },
};

/**
 * fraction-arithmetic.division-measuring.v1 — same lesson (HF-MAT-C-02-06),
 * same mathematics as `fractionDivisionFamily`, a "measurement division"
 * water-jug framing for round-to-round variety (manuscript: "Her har vi
 * én liter vand... et lille glas, der rummer en fjerdedel liter. Hvor
 * mange af de små glas kan vi fylde?" — i.e. how many times the divisor
 * fits in the dividend). Deliberately does NOT ask "hvor mange glas kan
 * du fylde HELT" (how many glasses can you fill COMPLETELY): that would
 * ask for floor(a/b), a different operation than the exact rational
 * quotient this family actually grades (reusing fractionDivisionFamily's
 * own referenceCheck/buildAnswerKey unchanged) — and the manuscript's own
 * clean whole-number example (1 ÷ 1/4 = 4) is the exception, not the rule,
 * for buildDivisionCandidate's actual output (e.g. 2 ÷ 3/5 = 10/3). Asks
 * for the exact count instead, explicitly allowing a non-whole answer.
 */
export const fractionDivisionMeasuringFamily: ExerciseFamilyDefinition<FractionBinaryOpParams, ExactFractionAnswerKey> = {
  familyId: "fraction-arithmetic.division-measuring.v1",
  generatorVersion: "fraction-arithmetic-v1",
  supportedLessonCodes: ["HF-MAT-C-02-06"],
  requiredConcepts: ["division-af-broeker", "omvendt-broek"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams: (rng: Rng, context: ExerciseLessonContext) => generateWithRetry(rng, buildDivisionCandidate),
  validateParams: validateOperands,
  referenceCheck: fractionDivisionFamily.referenceCheck,

  buildPromptDa(params) {
    return `Du har ${operandText(params.aN, params.aD)} liter saft. Et glas rummer ${operandText(params.bN, params.bD)} liter. Hvor mange glas svarer det til? (Det behøver ikke være et helt tal.)`;
  },

  buildAnswerKey: fractionDivisionFamily.buildAnswerKey,

  buildExplanationDa(params) {
    const quotient = divideFractions(toFraction(params.aN, params.aD), toFraction(params.bN, params.bD));
    return `Du regner, hvor mange gange ${operandText(params.bN, params.bD)} liter går op i ${operandText(params.aN, params.aD)} liter — vend glassets brøk om og gang i stedet for at dividere: ${operandText(params.aN, params.aD)} ÷ ${operandText(params.bN, params.bD)} = ${operandText(params.aN, params.aD)} × ${params.bD}/${params.bN} = ${params.aN * params.bD}/${params.aD * params.bN}${reducedSuffix(params.aN * params.bD, params.aD * params.bN, quotient)}${magnitudeNote(quotient)} glas.`;
  },

  buildHintsDa: fractionDivisionFamily.buildHintsDa,
  buildMisconceptionFeedbackDa: fractionDivisionFamily.buildMisconceptionFeedbackDa,
};
