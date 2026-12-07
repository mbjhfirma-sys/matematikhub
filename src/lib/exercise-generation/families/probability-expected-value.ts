import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.expected-value.v1 — serves HF-MAT-C-22-17 ("Gennemsnitlig
 * gevinst i et spil"): the expected net gain of a game — multiply each
 * possible net gain by its probability and sum, directly modeled on the
 * manuscript's own 3-outcome game (payout 0/10/20 kr, entry fee 5 kr,
 * probabilities 0.5/0.4/0.1).
 */

export type ExpectedValueParams = {
  entryFee: number;
  payouts: number[];
  parts: number[]; // probabilities as parts out of 10 (parallel array to payouts)
};

function buildCandidate(rng: Rng): ExpectedValueParams {
  const outcomeCount = randInt(rng, 3, 4);
  const payouts = Array.from({ length: outcomeCount }, () => randInt(rng, 0, 6) * 5).sort((a, b) => a - b);
  const total = 10;
  const cutPoints = new Set<number>();
  while (cutPoints.size < outcomeCount - 1) cutPoints.add(randInt(rng, 1, total - 1));
  const sortedCuts = [0, ...[...cutPoints].sort((a, b) => a - b), total];
  const parts = sortedCuts.slice(1).map((cut, i) => cut - sortedCuts[i]);
  const entryFee = randInt(rng, 1, 10);
  return { entryFee, payouts, parts };
}

function validateParams(params: ExpectedValueParams): string[] {
  const issues: string[] = [];
  if (params.payouts.length !== params.parts.length || params.payouts.length < 3) issues.push("payouts and parts must have the same length, at least 3");
  if (params.parts.reduce((s, p) => s + p, 0) !== 10) issues.push("parts must sum to 10");
  if (params.payouts.some((p) => !Number.isInteger(p) || p < 0)) issues.push("every payout must be a non-negative integer");
  if (params.entryFee < 0) issues.push("entryFee must be non-negative");
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Recomputes via the EXPECTED PAYOUT minus the entry fee (a single
 * subtraction applied once at the end), rather than `buildAnswerKey`'s own
 * per-outcome net-gain-times-probability sum (subtracting the entry fee
 * INSIDE every term before summing) — algebraically equal, but a
 * genuinely different computation order, used only as this family's
 * reference-check oracle. */
function expectedPayoutMinusFee(params: ExpectedValueParams): number {
  const expectedPayout = params.payouts.reduce((sum, payout, i) => sum + payout * (params.parts[i] / 10), 0);
  return roundTo2(expectedPayout - params.entryFee);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityExpectedValueFamily: ExerciseFamilyDefinition<ExpectedValueParams, DecimalField> = {
  familyId: "probability.expected-value.v1",
  generatorVersion: "probability-expected-value-v1",
  supportedLessonCodes: ["HF-MAT-C-22-17"],
  requiredConcepts: ["forventet-nettogevinst", "gennemsnitlig-gevinst", "vaegtet-sum"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): ExpectedValueParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.expected-value.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, expectedPayoutMinusFee(params), 0.01, "probability.expected-value.v1");
  },

  buildPromptDa(params) {
    const rows = params.payouts.map((payout, i) => `${payout} kr (sandsynlighed ${formatNumberDa(params.parts[i] / 10)})`).join(", ");
    return `Det koster ${params.entryFee} kr at spille et spil. Du kan vinde: ${rows}. Find den gennemsnitlige, forventede NETTOgevinst pr. spil (udbetaling minus indsats).`;
  },

  buildAnswerKey(params): DecimalField {
    const netGains = params.payouts.map((payout) => payout - params.entryFee);
    const expected = netGains.reduce((sum, netGain, i) => sum + netGain * (params.parts[i] / 10), 0);
    return { kind: "decimal", expected: roundTo2(expected), decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const netGains = params.payouts.map((payout) => payout - params.entryFee);
    const terms = netGains.map((netGain, i) => `${netGain} · ${formatNumberDa(params.parts[i] / 10)}`);
    const products = netGains.map((netGain, i) => roundTo2(netGain * (params.parts[i] / 10)));
    const total = roundTo2(products.reduce((s, v) => s + v, 0));
    return `Nettogevinsten ved hver udbetaling er udbetalingen minus indsatsen på ${params.entryFee} kr: ${netGains.join(", ")} kr. Vi ganger hver nettogevinst med dens sandsynlighed og lægger sammen: ${terms.join(" + ")} = ${products.map((p) => formatNumberDa(p)).join(" + ")} = ${formatNumberDa(total)} kr pr. spil.`;
  },

  buildHintsDa() {
    return ["Find først nettogevinsten for hver mulig udbetaling (udbetaling minus indsats), gang hver med dens sandsynlighed, og læg produkterne sammen."];
  },

  boundaryParams() {
    return [
      { entryFee: 5, payouts: [0, 10, 20], parts: [5, 4, 1] }, // manuscript 22-17: forventet nettogevinst = 1 kr
      { entryFee: 0, payouts: [0, 10, 20], parts: [5, 4, 1] }, // manuscript's own "prøv selv": forventet UDBETALING (no entry fee) = 6 kr
    ];
  },
};
