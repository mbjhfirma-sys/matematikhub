import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.complement-rule.v1 — serves HF-MAT-C-22-12 ("Den modsatte
 * hændelse"): P(ikke A) = 1 − P(A), both the direct form (a given P(A),
 * find the complement — the manuscript's own die/weather examples) and
 * the "at least one success in n independent trials" application (the
 * manuscript's own "mindst én krone i to kast" derivation, generalized to
 * n independent trials with per-trial success probability p).
 */

const ASK_FOR_VALUES = ["direkte", "mindst-en"] as const;

type DirectScenario = { askFor: "direkte"; labelDa: string; probabilityA: number };
type AtLeastOneScenario = { askFor: "mindst-en"; trialCount: number; successProbability: number; labelDa: string };
export type ComplementRuleParams = DirectScenario | AtLeastOneScenario;

const DIRECT_SCENARIOS: { labelDa: string; probabilityA: number }[] = [
  { labelDa: "at slå en sekser med en fair terning", probabilityA: 1 / 6 },
  { labelDa: "at det regner i morgen", probabilityA: 0.3 },
  { labelDa: "at trække et es fra et spil kort uden jokere", probabilityA: 4 / 52 },
  { labelDa: "at vinde i et spil", probabilityA: 0.2 },
  { labelDa: "at et lykkehjul stopper på rød", probabilityA: 0.4 },
];

const AT_LEAST_ONE_SCENARIOS: { labelDa: string; successProbability: number }[] = [
  { labelDa: "at få mindst én krone", successProbability: 0.5 },
  { labelDa: "at slå mindst én sekser", successProbability: 1 / 6 },
  { labelDa: "at trække mindst ét es (med tilbagelægning hver gang)", successProbability: 4 / 52 },
];

function buildCandidate(rng: Rng): ComplementRuleParams {
  const askFor = pick(rng, ASK_FOR_VALUES);
  if (askFor === "direkte") return { askFor, ...pick(rng, DIRECT_SCENARIOS) };
  const base = pick(rng, AT_LEAST_ONE_SCENARIOS);
  return { askFor, trialCount: randInt(rng, 2, 4), successProbability: base.successProbability, labelDa: base.labelDa };
}

function validateParams(params: ComplementRuleParams): string[] {
  const issues: string[] = [];
  if (params.askFor === "direkte") {
    if (params.probabilityA < 0 || params.probabilityA > 1) issues.push("probabilityA must be between 0 and 1");
  } else {
    if (!Number.isInteger(params.trialCount) || params.trialCount < 2 || params.trialCount > 6) issues.push("trialCount must be an integer between 2 and 6");
    if (params.successProbability < 0 || params.successProbability > 1) issues.push("successProbability must be between 0 and 1");
  }
  return issues;
}

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** For "direkte": recomputes 1−P(A) via percent-unit arithmetic (a
 * different unit path than `buildAnswerKey`'s own decimal subtraction).
 * For "mindst-en": recomputes the no-success probability via REPEATED
 * MULTIPLICATION in a loop, rather than `buildAnswerKey`'s own `** `
 * exponent operator — a genuinely different mechanism, used only as this
 * family's reference-check oracle. */
function independentComplement(params: ComplementRuleParams): number {
  if (params.askFor === "direkte") {
    const percentA = params.probabilityA * 100;
    return roundTo4((100 - percentA) / 100);
  }
  let noSuccessProbability = 1;
  for (let i = 0; i < params.trialCount; i++) noSuccessProbability *= 1 - params.successProbability;
  return roundTo4(1 - noSuccessProbability);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityComplementRuleFamily: ExerciseFamilyDefinition<ComplementRuleParams, DecimalField> = {
  familyId: "probability.complement-rule.v1",
  generatorVersion: "probability-complement-rule-v1",
  supportedLessonCodes: ["HF-MAT-C-22-12"],
  requiredConcepts: ["modsat-haendelse", "p-ikke-a-lig-en-minus-p-a", "mindst-en-ud-af-n-forsoeg"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): ComplementRuleParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.complement-rule.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, independentComplement(params), 0.0001, "probability.complement-rule.v1");
  },

  buildPromptDa(params) {
    if (params.askFor === "direkte") {
      return `Sandsynligheden for ${params.labelDa} er ${formatNumberDa(roundTo4(params.probabilityA))}. Find sandsynligheden for den modsatte hændelse (at det IKKE sker).`;
    }
    return `Vi udfører ${params.trialCount} uafhængige forsøg, hvor sandsynligheden for succes i hvert forsøg er ${formatNumberDa(roundTo4(params.successProbability))}. Find sandsynligheden for ${params.labelDa} ud af de ${params.trialCount} forsøg.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.askFor === "direkte") {
      return { kind: "decimal", expected: roundTo4(1 - params.probabilityA), decimalPlaces: 4, absoluteTolerance: 0.0001 };
    }
    const noSuccessProbability = (1 - params.successProbability) ** params.trialCount;
    return { kind: "decimal", expected: roundTo4(1 - noSuccessProbability), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    if (params.askFor === "direkte") {
      return `P(ikke A) = 1 − P(A) = 1 − ${formatNumberDa(roundTo4(params.probabilityA))} = ${formatNumberDa(roundTo4(1 - params.probabilityA))}.`;
    }
    const noSuccess = roundTo4((1 - params.successProbability) ** params.trialCount);
    return `Det modsatte af "${params.labelDa}" er, at INGEN af de ${params.trialCount} forsøg lykkes. Da forsøgene er uafhængige, ganger vi: (1 − ${formatNumberDa(roundTo4(params.successProbability))})^${params.trialCount} = ${formatNumberDa(noSuccess)}. Derfor er P(${params.labelDa}) = 1 − ${formatNumberDa(noSuccess)} = ${formatNumberDa(roundTo4(1 - noSuccess))}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "direkte") return ["Træk den kendte sandsynlighed fra 1."];
    return ["Find først sandsynligheden for, at INGEN af forsøgene lykkes (gang sandsynlighederne for 'ingen succes' sammen), og træk derefter resultatet fra 1."];
  },

  boundaryParams() {
    return [
      { askFor: "direkte", labelDa: "at slå en sekser med en fair terning", probabilityA: 1 / 6 }, // manuscript 22-12: P(ikke seks)=5/6
      { askFor: "mindst-en", trialCount: 2, successProbability: 0.5, labelDa: "at få mindst én krone" }, // manuscript 22-12: 1-(1/4)=3/4
      { askFor: "direkte", labelDa: "at det regner i morgen", probabilityA: 0.3 }, // manuscript's own "prøv selv": P(ikke regn)=0.7
    ];
  },
};
