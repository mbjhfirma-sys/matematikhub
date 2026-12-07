import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { combinations } from "@/lib/math/combinatorics";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.combinatorial-counting.v1 — serves HF-MAT-C-22-16
 * ("Kombinatorik i sandsynlighedsregning"): drawing two different balls
 * without replacement from a bag of two colors, using combinations
 * (K(n,r)) to count possible and favorable pairs — directly modeled on
 * the manuscript's own 3-red/3-blue, draw-2 example, across its three
 * variants (two of the SAME color, one of EACH color, two red OR two
 * blue). Reuses `combinations()` from chapter 21's shared module, exactly
 * the probability bridge the curriculum-production directive asked for.
 */

const ASK_FOR_VALUES = ["to-ens-farve", "en-af-hver", "to-ens-farve-begge"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type CombinatorialCountingParams = { askFor: AskFor; redCount: number; blueCount: number; targetColor?: "rød" | "blå" };

function buildCandidate(rng: Rng): CombinatorialCountingParams {
  const redCount = randInt(rng, 2, 5);
  const blueCount = randInt(rng, 2, 5);
  const askFor = ASK_FOR_VALUES[randInt(rng, 0, ASK_FOR_VALUES.length - 1)];
  if (askFor === "to-ens-farve") return { askFor, redCount, blueCount, targetColor: randInt(rng, 0, 1) === 1 ? "rød" : "blå" };
  return { askFor, redCount, blueCount };
}

function validateParams(params: CombinatorialCountingParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.redCount) || !Number.isInteger(params.blueCount) || params.redCount < 2 || params.blueCount < 2) {
    issues.push("redCount and blueCount must be integers of at least 2 (so 'two of a color' is possible)");
  }
  if (params.askFor === "to-ens-farve" && !params.targetColor) issues.push("targetColor is required for askFor 'to-ens-farve'");
  return issues;
}

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Recomputes via the conditional-probability chain (P(first) ·
 * P(second | first), multiplying step by step as the bag shrinks) — a
 * genuinely different derivation from `buildAnswerKey`'s own
 * combinations-ratio approach (K(favorable,2)/K(total,2) or similar),
 * used only as this family's reference-check oracle, mirroring the
 * manuscript's own "kan vi kontrollere det på en anden måde?" check. */
function conditionalChainProbability(params: CombinatorialCountingParams): number {
  const total = params.redCount + params.blueCount;
  if (params.askFor === "to-ens-farve") {
    const count = params.targetColor === "rød" ? params.redCount : params.blueCount;
    return roundTo4((count / total) * ((count - 1) / (total - 1)));
  }
  if (params.askFor === "en-af-hver") {
    const redThenBlue = (params.redCount / total) * (params.blueCount / (total - 1));
    const blueThenRed = (params.blueCount / total) * (params.redCount / (total - 1));
    return roundTo4(redThenBlue + blueThenRed);
  }
  const bothRed = (params.redCount / total) * ((params.redCount - 1) / (total - 1));
  const bothBlue = (params.blueCount / total) * ((params.blueCount - 1) / (total - 1));
  return roundTo4(bothRed + bothBlue);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityCombinatorialCountingFamily: ExerciseFamilyDefinition<CombinatorialCountingParams, DecimalField> = {
  familyId: "probability.combinatorial-counting.v1",
  generatorVersion: "probability-combinatorial-counting-v1",
  supportedLessonCodes: ["HF-MAT-C-22-16"],
  requiredConcepts: ["kombinationer-i-sandsynlighed", "traek-uden-tilbagelaegning", "gunstige-over-mulige-par"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): CombinatorialCountingParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.combinatorial-counting.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, conditionalChainProbability(params), 0.0001, "probability.combinatorial-counting.v1");
  },

  buildPromptDa(params) {
    const total = params.redCount + params.blueCount;
    const base = `En pose indeholder ${params.redCount} røde og ${params.blueCount} blå kugler (${total} i alt, alle forskellige). Vi trækker 2 kugler uden at lægge den første tilbage, og alle par er lige sandsynlige.`;
    if (params.askFor === "to-ens-farve") return `${base} Find sandsynligheden for at få 2 ${params.targetColor} kugler.`;
    if (params.askFor === "en-af-hver") return `${base} Find sandsynligheden for at få præcis én rød og én blå kugle.`;
    return `${base} Find sandsynligheden for at få enten 2 røde eller 2 blå kugler.`;
  },

  buildAnswerKey(params): DecimalField {
    const total = params.redCount + params.blueCount;
    const possible = combinations(total, 2);
    let favorable: number;
    if (params.askFor === "to-ens-farve") {
      favorable = combinations(params.targetColor === "rød" ? params.redCount : params.blueCount, 2);
    } else if (params.askFor === "en-af-hver") {
      favorable = params.redCount * params.blueCount;
    } else {
      favorable = combinations(params.redCount, 2) + combinations(params.blueCount, 2);
    }
    return { kind: "decimal", expected: roundTo4(favorable / possible), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    const total = params.redCount + params.blueCount;
    const possible = combinations(total, 2);
    if (params.askFor === "to-ens-farve") {
      const count = params.targetColor === "rød" ? params.redCount : params.blueCount;
      const favorable = combinations(count, 2);
      return `Mulige par: K(${total},2) = ${possible}. Gunstige par (2 ${params.targetColor}): K(${count},2) = ${favorable}. Sandsynlighed: ${favorable}/${possible} = ${formatNumberDa(roundTo4(favorable / possible))}.`;
    }
    if (params.askFor === "en-af-hver") {
      const favorable = params.redCount * params.blueCount;
      return `Mulige par: K(${total},2) = ${possible}. Gunstige par (én rød OG én blå): multiplikationsprincippet giver ${params.redCount} · ${params.blueCount} = ${favorable}. Sandsynlighed: ${favorable}/${possible} = ${formatNumberDa(roundTo4(favorable / possible))}.`;
    }
    const redPairs = combinations(params.redCount, 2);
    const bluePairs = combinations(params.blueCount, 2);
    const favorable = redPairs + bluePairs;
    return `Mulige par: K(${total},2) = ${possible}. Par af 2 røde: K(${params.redCount},2) = ${redPairs}. Par af 2 blå: K(${params.blueCount},2) = ${bluePairs}. De to typer er disjunkte, så vi lægger dem sammen (additionsprincippet): ${redPairs} + ${bluePairs} = ${favorable}. Sandsynlighed: ${favorable}/${possible} = ${formatNumberDa(roundTo4(favorable / possible))}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "en-af-hver") return ["Brug multiplikationsprincippet for de gunstige par (én fra hver farve), og kombinationsformlen for de mulige par."];
    return ["Brug kombinationsformlen K(n,r) til at tælle både de mulige og de gunstige par, og tjek, at alle par faktisk er lige sandsynlige."];
  },

  boundaryParams() {
    return [
      { askFor: "to-ens-farve", redCount: 3, blueCount: 3, targetColor: "rød" }, // manuscript 22-16: K(3,2)/K(6,2)=3/15=0.2
      { askFor: "en-af-hver", redCount: 3, blueCount: 3 }, // manuscript 22-16: 9/15=0.6
      { askFor: "to-ens-farve-begge", redCount: 3, blueCount: 3 }, // manuscript 22-16: 6/15=0.4
    ];
  },
};
