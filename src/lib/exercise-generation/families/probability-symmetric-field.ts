import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.symmetric-field.v1 — serves HF-MAT-C-22-08 ("Symmetrisk
 * sandsynlighedsfelt"): in a symmetric field (n equally likely outcomes),
 * each outcome has probability p = 1/n. Scenarios mirror the manuscript's
 * own (a fair die, an 8-field spinner read by number, a deck of distinct
 * cards), each varying only in n.
 */

const SCENARIO_LABELS: { labelDa: string; n: number }[] = [
  { labelDa: "en fair terning med 6 sider, og du registrerer det viste tal", n: 6 },
  { labelDa: "et lykkehjul med 8 lige store, nummererede felter, og du registrerer feltets nummer", n: 8 },
  { labelDa: "en bunke med 20 forskellige kort, der er lige sandsynlige, og du trækker ét tilfældigt", n: 20 },
  { labelDa: "en mønt, der kastes, og du registrerer siden", n: 2 },
  { labelDa: "et lykkehjul med 12 lige store, nummererede felter, og du registrerer feltets nummer", n: 12 },
];

export type SymmetricFieldParams = { labelDa: string; n: number };

function buildCandidate(rng: Rng): SymmetricFieldParams {
  return pick(rng, SCENARIO_LABELS);
}

function validateParams(params: SymmetricFieldParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.n) || params.n < 2 || params.n > 100) issues.push("n must be an integer between 2 and 100");
  return issues;
}

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Binary search for the p where n·p = 1 — a genuinely different numeric
 * derivation from `buildAnswerKey`'s own direct 1/n division, used only
 * as this family's reference-check oracle. */
function probabilityViaBinarySearch(n: number): number {
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (mid * n < 1) lo = mid;
    else hi = mid;
  }
  return roundTo4((lo + hi) / 2);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilitySymmetricFieldFamily: ExerciseFamilyDefinition<SymmetricFieldParams, DecimalField> = {
  familyId: "probability.symmetric-field.v1",
  generatorVersion: "probability-symmetric-field-v1",
  supportedLessonCodes: ["HF-MAT-C-22-08"],
  requiredConcepts: ["symmetrisk-sandsynlighedsfelt", "p-lig-en-over-n"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): SymmetricFieldParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.symmetric-field.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, probabilityViaBinarySearch(params.n), 0.0001, "probability.symmetric-field.v1");
  },

  buildPromptDa(params) {
    return `Du har ${params.labelDa}. Udfaldsrummet er symmetrisk (alle udfald er lige sandsynlige). Hvad er sandsynligheden for ét bestemt udfald?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: roundTo4(1 / params.n), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    const p = roundTo4(1 / params.n);
    return `Der er ${params.n} lige sandsynlige udfald. Da sandsynlighederne tilsammen skal give 1, og alle ${params.n} er ens, gælder ${params.n}·p = 1, altså p = 1/${params.n} = ${formatNumberDa(p)}.`;
  },

  buildHintsDa(params) {
    return [`Brug formlen p = 1/n, hvor n er antallet af lige sandsynlige udfald (her n = ${params.n}).`];
  },

  boundaryParams() {
    return [
      { labelDa: SCENARIO_LABELS[0].labelDa, n: 6 }, // manuscript 22-08: p=1/6
      { labelDa: SCENARIO_LABELS[1].labelDa, n: 8 }, // manuscript 22-08: p=1/8=0.125
      { labelDa: SCENARIO_LABELS[2].labelDa, n: 20 }, // manuscript's own "prøv selv": p=1/20=0.05
    ];
  },
};
