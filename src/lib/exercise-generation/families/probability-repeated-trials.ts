import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { combinations } from "@/lib/math/combinatorics";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.repeated-trials.v1 — serves HF-MAT-C-22-14 ("Gentagne
 * tilfældige forsøg"): the probability of one SPECIFIC sequence of
 * outcomes across n independent trials (multiply straight through, the
 * manuscript's own "krone, plat, krone" example), and the probability of
 * EXACTLY k successes among n independent trials regardless of order
 * (the manuscript's own "præcis to kroner" example — three ordered
 * sequences, each counted) — directly reusing `combinations()` from
 * chapter 21's shared combinatorics module, exactly the bridge the
 * curriculum-production directive asked for.
 */

const ASK_FOR_VALUES = ["bestemt-raekkefoelge", "praecis-k-success"] as const;

const SETUPS: { labelDa: string; successLabelDa: string; failureLabelDa: string; successProbability: number }[] = [
  { labelDa: "en fair mønt", successLabelDa: "krone", failureLabelDa: "plat", successProbability: 0.5 },
  { labelDa: "et lykkehjul (0,4 rød / 0,6 blå)", successLabelDa: "rød", failureLabelDa: "blå", successProbability: 0.4 },
];

type SequenceScenario = { askFor: "bestemt-raekkefoelge"; setupIndex: number; sequence: boolean[] };
type ExactCountScenario = { askFor: "praecis-k-success"; setupIndex: number; trialCount: number; successCount: number };
export type RepeatedTrialsParams = SequenceScenario | ExactCountScenario;

function buildCandidate(rng: Rng): RepeatedTrialsParams {
  const setupIndex = randInt(rng, 0, SETUPS.length - 1);
  const askFor = pick(rng, ASK_FOR_VALUES);
  if (askFor === "bestemt-raekkefoelge") {
    const trialCount = randInt(rng, 2, 4);
    const sequence = Array.from({ length: trialCount }, () => randInt(rng, 0, 1) === 1);
    return { askFor, setupIndex, sequence };
  }
  const trialCount = randInt(rng, 3, 5);
  const successCount = randInt(rng, 0, trialCount);
  return { askFor, setupIndex, trialCount, successCount };
}

function validateParams(params: RepeatedTrialsParams): string[] {
  const issues: string[] = [];
  if (params.setupIndex < 0 || params.setupIndex >= SETUPS.length) issues.push("setupIndex out of range");
  if (params.askFor === "bestemt-raekkefoelge") {
    if (params.sequence.length < 2 || params.sequence.length > 6) issues.push("sequence length must be between 2 and 6");
  } else {
    if (!Number.isInteger(params.trialCount) || params.trialCount < 2 || params.trialCount > 8) issues.push("trialCount must be an integer between 2 and 8");
    if (!Number.isInteger(params.successCount) || params.successCount < 0 || params.successCount > params.trialCount) issues.push("successCount must be between 0 and trialCount");
  }
  return issues;
}

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Display-only precision for an explanation's own literal arithmetic
 * (2026-12-12 independent-audit finding #2): `roundTo4` is the right
 * precision for the GRADED answer, but using it on an intermediate
 * factor and then stating "factor · factor = total" with a 4-decimal
 * factor and a `roundTo4(unrounded total)` is a FALSE equation whenever
 * the true product needs more than 4 decimals (10 · 0,0313 = 0,3125 is
 * not actually true — 10 · 0,0313 = 0,313). Every probability this
 * family's two setups (p = 0.5 or 0.4) can ever produce is p^a·(1−p)^b
 * for a+b = trialCount ≤ 8 — always a FINITE decimal needing at most 8
 * places (1/2^n and fractions with a denominator of 5^n both terminate)
 * — so rounding to 8 places only strips floating-point representation
 * noise (0.4 and 0.6 are not exact in binary) without ever losing a real
 * digit, keeping every "a · b = c" sentence below literally true. */
function roundTo8(value: number): number {
  return Math.round(value * 1e8) / 1e8;
}

/** For "bestemt-raekkefoelge": a recursive derivation (peel one trial off
 * the front, recurse on the rest) — a genuinely different mechanism from
 * `buildAnswerKey`'s own `reduce` accumulation. For "praecis-k-success": a
 * brute-force enumeration over all 2^n binary trial sequences, summing the
 * probability of every sequence with exactly k successes — independent of
 * `buildAnswerKey`'s own closed-form `combinations(n,k)·p^k·(1−p)^(n−k)`.
 * Used only as this family's reference-check oracle. */
function independentProbability(params: RepeatedTrialsParams, p: number): number {
  if (params.askFor === "bestemt-raekkefoelge") {
    function recurse(remaining: boolean[]): number {
      if (remaining.length === 0) return 1;
      const [first, ...rest] = remaining;
      return (first ? p : 1 - p) * recurse(rest);
    }
    return roundTo4(recurse(params.sequence));
  }
  const { trialCount, successCount } = params;
  let total = 0;
  for (let mask = 0; mask < 2 ** trialCount; mask++) {
    let successes = 0;
    let probability = 1;
    for (let trial = 0; trial < trialCount; trial++) {
      const isSuccess = ((mask >> trial) & 1) === 1;
      if (isSuccess) successes++;
      probability *= isSuccess ? p : 1 - p;
    }
    if (successes === successCount) total += probability;
  }
  return roundTo4(total);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityRepeatedTrialsFamily: ExerciseFamilyDefinition<RepeatedTrialsParams, DecimalField> = {
  familyId: "probability.repeated-trials.v1",
  generatorVersion: "probability-repeated-trials-v1",
  supportedLessonCodes: ["HF-MAT-C-22-14"],
  requiredConcepts: ["uafhaengige-gentagelser", "bestemt-raekkefoelge", "praecis-k-succeser-blandt-n"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): RepeatedTrialsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.repeated-trials.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const p = SETUPS[params.setupIndex].successProbability;
    return verifyByRecomputation(answerKey.expected, independentProbability(params, p), 0.0001, "probability.repeated-trials.v1");
  },

  buildPromptDa(params) {
    const setup = SETUPS[params.setupIndex];
    if (params.askFor === "bestemt-raekkefoelge") {
      const sequenceText = params.sequence.map((s) => (s ? setup.successLabelDa : setup.failureLabelDa)).join(", ");
      return `Vi bruger ${setup.labelDa} ${params.sequence.length} gange, uafhængigt hver gang. Find sandsynligheden for PRÆCIS denne rækkefølge: ${sequenceText}.`;
    }
    return `Vi bruger ${setup.labelDa} ${params.trialCount} gange, uafhængigt hver gang. Find sandsynligheden for PRÆCIS ${params.successCount} gang(e) "${setup.successLabelDa}" blandt de ${params.trialCount} forsøg (uanset rækkefølge).`;
  },

  buildAnswerKey(params): DecimalField {
    const p = SETUPS[params.setupIndex].successProbability;
    if (params.askFor === "bestemt-raekkefoelge") {
      const expected = params.sequence.reduce((product, isSuccess) => product * (isSuccess ? p : 1 - p), 1);
      return { kind: "decimal", expected: roundTo4(expected), decimalPlaces: 4, absoluteTolerance: 0.0001 };
    }
    const { trialCount, successCount } = params;
    const expected = combinations(trialCount, successCount) * p ** successCount * (1 - p) ** (trialCount - successCount);
    return { kind: "decimal", expected: roundTo4(expected), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    const setup = SETUPS[params.setupIndex];
    const p = setup.successProbability;
    if (params.askFor === "bestemt-raekkefoelge") {
      const factors = params.sequence.map((s) => (s ? p : 1 - p));
      const product = roundTo8(factors.reduce((a, b) => a * b, 1));
      return `Fordi forsøgene er uafhængige, ganger vi sandsynlighederne for hvert trin i den viste rækkefølge: ${factors.map((f) => formatNumberDa(f)).join(" · ")} = ${formatNumberDa(product)}.`;
    }
    const { trialCount, successCount } = params;
    const waysCount = combinations(trialCount, successCount);
    // Every number stated in the "a · b = c" sentence below must make
    // that equation LITERALLY true — not just each side separately close
    // to the right ballpark. Rounding `perSequenceProbability` to 4
    // decimals and then stating "10 · 0,0313 = 0,3125" is a false
    // equation (10 · 0,0313 is actually 0,313) even though the final
    // 0,3125 itself is correct against the answer key (2026-12-12
    // independent-audit finding #2, found right after fixing finding #1
    // above). `roundTo8` only strips floating-point noise, never a real
    // digit (see its own comment), so every number here is exact.
    const perSequenceProbability = roundTo8(p ** successCount * (1 - p) ** (trialCount - successCount));
    const total = roundTo8(waysCount * perSequenceProbability);
    return `Der er K(${trialCount},${successCount}) = ${waysCount} forskellige rækkefølger med præcis ${successCount} succes(er). Hver af disse rækkefølger har samme sandsynlighed, ${formatNumberDa(p)}^${successCount} · ${formatNumberDa(1 - p)}^${trialCount - successCount} = ${formatNumberDa(perSequenceProbability)}. Vi lægger de ${waysCount} rækkefølgers sandsynligheder sammen: ${waysCount} · ${formatNumberDa(perSequenceProbability)} = ${formatNumberDa(total)}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "bestemt-raekkefoelge") return ["Gang sandsynlighederne for hvert forsøg sammen, i den rækkefølge, der er vist."];
    return ["Find først, hvor mange forskellige rækkefølger der giver det ønskede antal succeser (brug kombinationsformlen), og gang derefter med sandsynligheden for én af disse rækkefølger."];
  },

  boundaryParams() {
    return [
      { askFor: "bestemt-raekkefoelge", setupIndex: 0, sequence: [true, false, true] }, // manuscript 22-14: krone,plat,krone = 1/8
      { askFor: "praecis-k-success", setupIndex: 0, trialCount: 3, successCount: 2 }, // manuscript 22-14: præcis to kroner = 3/8
      { askFor: "bestemt-raekkefoelge", setupIndex: 1, sequence: [true, false] }, // manuscript 22-14: rød efterfulgt af blå = 0.4·0.6=0.24
    ];
  },
};
