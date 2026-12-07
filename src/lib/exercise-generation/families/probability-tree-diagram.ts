import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.tree-diagram.v1 — serves HF-MAT-C-22-15 ("Udfaldstabeller og
 * sandsynlighedstræer"): a two-step independent process, possibly with
 * UNEQUAL per-step probabilities (the manuscript's own 0.7/0.3 lykkehjul,
 * drawn twice), either asking for one SPECIFIC path (multiply along the
 * branches) or for "one of each" (sum the two different-order paths) — the
 * manuscript's own explicit point that you cannot just count 2 of 4 leaves
 * when the leaves aren't equally likely.
 */

const ASK_FOR_VALUES = ["en-bestemt-vej", "en-af-hver"] as const;

const LABEL_PAIRS: [string, string][] = [
  ["krone", "plat"],
  ["rød", "blå"],
  ["rød", "grøn"],
];

const P_VALUES = [0.5, 0.4, 0.3, 0.6, 0.7];

type SpecificPathScenario = { askFor: "en-bestemt-vej"; pA: number; labelA: string; labelB: string; firstIsA: boolean; secondIsA: boolean };
type OneOfEachScenario = { askFor: "en-af-hver"; pA: number; labelA: string; labelB: string };
export type TreeDiagramParams = SpecificPathScenario | OneOfEachScenario;

function buildCandidate(rng: Rng): TreeDiagramParams {
  const [labelA, labelB] = pick(rng, LABEL_PAIRS);
  const pA = pick(rng, P_VALUES);
  const askFor = pick(rng, ASK_FOR_VALUES);
  if (askFor === "en-af-hver") return { askFor, pA, labelA, labelB };
  return { askFor, pA, labelA, labelB, firstIsA: randInt(rng, 0, 1) === 1, secondIsA: randInt(rng, 0, 1) === 1 };
}

function validateParams(params: TreeDiagramParams): string[] {
  const issues: string[] = [];
  if (params.pA <= 0 || params.pA >= 1) issues.push("pA must be strictly between 0 and 1");
  return issues;
}

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Builds all 4 leaves of the tree as an explicit data structure (an
 * array of {first, second, probability} objects), then filters and sums —
 * a genuinely different mechanism from `buildAnswerKey`'s own direct
 * arithmetic formula, used only as this family's reference-check oracle. */
function treeLeafSum(params: TreeDiagramParams): number {
  const pA = params.pA;
  const leaves = [
    { first: true, second: true, probability: pA * pA },
    { first: true, second: false, probability: pA * (1 - pA) },
    { first: false, second: true, probability: (1 - pA) * pA },
    { first: false, second: false, probability: (1 - pA) * (1 - pA) },
  ];
  if (params.askFor === "en-bestemt-vej") {
    const match = leaves.find((leaf) => leaf.first === params.firstIsA && leaf.second === params.secondIsA);
    return roundTo4(match?.probability ?? 0);
  }
  const matching = leaves.filter((leaf) => leaf.first !== leaf.second);
  return roundTo4(matching.reduce((sum, leaf) => sum + leaf.probability, 0));
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityTreeDiagramFamily: ExerciseFamilyDefinition<TreeDiagramParams, DecimalField> = {
  familyId: "probability.tree-diagram.v1",
  generatorVersion: "probability-tree-diagram-v1",
  supportedLessonCodes: ["HF-MAT-C-22-15"],
  requiredConcepts: ["sandsynlighedstrae", "udfaldstabel", "gang-langs-en-vej", "laeg-flere-veje-sammen"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): TreeDiagramParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.tree-diagram.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, treeLeafSum(params), 0.0001, "probability.tree-diagram.v1");
  },

  buildPromptDa(params) {
    const { labelA, labelB, pA } = params;
    if (params.askFor === "en-bestemt-vej") {
      const first = params.firstIsA ? labelA : labelB;
      const second = params.secondIsA ? labelA : labelB;
      return `Vi udfører et forsøg to gange uafhængigt. Hver gang er resultatet enten "${labelA}" (sandsynlighed ${formatNumberDa(roundTo4(pA))}) eller "${labelB}" (sandsynlighed ${formatNumberDa(roundTo4(1 - pA))}). Find sandsynligheden for PRÆCIS denne rækkefølge: ${first} efterfulgt af ${second}.`;
    }
    return `Vi udfører et forsøg to gange uafhængigt. Hver gang er resultatet enten "${labelA}" (sandsynlighed ${formatNumberDa(roundTo4(pA))}) eller "${labelB}" (sandsynlighed ${formatNumberDa(roundTo4(1 - pA))}). Find sandsynligheden for, at vi får ÉN af hver (${labelA} og ${labelB}, i en vilkårlig rækkefølge).`;
  },

  buildAnswerKey(params): DecimalField {
    const { pA } = params;
    if (params.askFor === "en-bestemt-vej") {
      const pFirst = params.firstIsA ? pA : 1 - pA;
      const pSecond = params.secondIsA ? pA : 1 - pA;
      return { kind: "decimal", expected: roundTo4(pFirst * pSecond), decimalPlaces: 4, absoluteTolerance: 0.0001 };
    }
    return { kind: "decimal", expected: roundTo4(2 * pA * (1 - pA)), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    const { labelA, labelB, pA } = params;
    if (params.askFor === "en-bestemt-vej") {
      const pFirst = params.firstIsA ? pA : 1 - pA;
      const pSecond = params.secondIsA ? pA : 1 - pA;
      return `Vi ganger sandsynlighederne langs den viste vej: ${formatNumberDa(roundTo4(pFirst))} · ${formatNumberDa(roundTo4(pSecond))} = ${formatNumberDa(roundTo4(pFirst * pSecond))}.`;
    }
    const pathOne = roundTo4(pA * (1 - pA));
    const pathTwo = roundTo4((1 - pA) * pA);
    return `Der er to forskellige veje, der giver én af hver: ${labelA} efterfulgt af ${labelB} (${formatNumberDa(roundTo4(pA))} · ${formatNumberDa(roundTo4(1 - pA))} = ${formatNumberDa(pathOne)}), og ${labelB} efterfulgt af ${labelA} (${formatNumberDa(roundTo4(1 - pA))} · ${formatNumberDa(roundTo4(pA))} = ${formatNumberDa(pathTwo)}). Vi lægger de to vejes sandsynligheder sammen: ${formatNumberDa(pathOne)} + ${formatNumberDa(pathTwo)} = ${formatNumberDa(roundTo4(pathOne + pathTwo))}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "en-bestemt-vej") return ["Gang sandsynlighederne langs den ene, bestemte vej i træet."];
    return ["Find begge de veje, der giver én af hver (i hver sin rækkefølge), gang langs hver vej for sig, og læg de to resultater sammen."];
  },

  boundaryParams() {
    return [
      { askFor: "en-af-hver", pA: 0.5, labelA: "krone", labelB: "plat" }, // manuscript 22-15: 2·0.5·0.5=0.5
      { askFor: "en-af-hver", pA: 0.7, labelA: "rød", labelB: "blå" }, // manuscript 22-15: 2·0.7·0.3=0.42
      { askFor: "en-bestemt-vej", pA: 0.5, labelA: "krone", labelB: "plat", firstIsA: false, secondIsA: true }, // manuscript 22-15: plat efterfulgt af krone = 0.25
    ];
  },
};
