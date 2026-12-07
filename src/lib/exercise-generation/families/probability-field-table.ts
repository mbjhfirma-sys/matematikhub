import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * probability.field-table.v1 — serves HF-MAT-C-22-05 ("Sandsynlighedsfelt")
 * and HF-MAT-C-22-06 ("Sandsynlighedstabeller"), which teach essentially
 * the same two skills (read a given probability from a table; sum a
 * disjoint subset's probabilities) via the same lykkehjul-style setup —
 * outcomes with "parts out of 10" probabilities, directly modeled on the
 * manuscript's own 5/3/2-out-of-10 wheel.
 */

const ASK_FOR_VALUES = ["enkelt-sandsynlighed", "forening"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type FieldTableParams = {
  askFor: AskFor;
  outcomeNames: string[];
  parts: number[];
  total: number;
  targetIndex?: number;
  unionIndices?: number[];
};

const COLOR_POOL = ["rød", "blå", "grøn", "gul"];

/** Samples `count` distinct items from `items` without replacement,
 * via repeated `pick` against a shrinking remaining pool. */
function sampleDistinct<T>(rng: Rng, items: readonly T[], count: number): T[] {
  const remaining = [...items];
  const sample: T[] = [];
  for (let i = 0; i < count && remaining.length > 0; i++) {
    const index = remaining.indexOf(pick(rng, remaining));
    sample.push(remaining[index]);
    remaining.splice(index, 1);
  }
  return sample;
}

function buildCandidate(rng: Rng): FieldTableParams {
  const outcomeCount = randInt(rng, 3, 4);
  const outcomeNames = sampleDistinct(rng, COLOR_POOL, outcomeCount);
  // Build `parts` summing to `total` (shares of a 10-part wheel, mirroring
  // the manuscript's own 5/3/2-out-of-10 scheme) by drawing outcomeCount-1
  // "cut points" in [1, total-1] and taking consecutive gaps.
  const total = 10;
  const cutPoints = new Set<number>();
  while (cutPoints.size < outcomeCount - 1) cutPoints.add(randInt(rng, 1, total - 1));
  const sortedCuts = [0, ...[...cutPoints].sort((a, b) => a - b), total];
  const parts = sortedCuts.slice(1).map((cut, i) => cut - sortedCuts[i]);

  const askFor = pick(rng, ASK_FOR_VALUES);
  if (askFor === "enkelt-sandsynlighed") {
    return { askFor, outcomeNames, parts, total, targetIndex: randInt(rng, 0, outcomeCount - 1) };
  }
  const unionSize = randInt(rng, 2, outcomeCount - 1);
  const unionIndices = sampleDistinct(
    rng,
    outcomeNames.map((_, i) => i),
    unionSize,
  );
  return { askFor, outcomeNames, parts, total, unionIndices };
}

function validateParams(params: FieldTableParams): string[] {
  const issues: string[] = [];
  if (params.outcomeNames.length < 3 || params.outcomeNames.length !== params.parts.length) issues.push("outcomeNames and parts must have the same length, at least 3");
  if (params.parts.some((p) => !Number.isInteger(p) || p < 1)) issues.push("every part must be a positive integer");
  if (params.parts.reduce((s, p) => s + p, 0) !== params.total) issues.push("parts must sum to total");
  if (params.askFor === "enkelt-sandsynlighed" && (params.targetIndex === undefined || params.targetIndex < 0 || params.targetIndex >= params.outcomeNames.length)) {
    issues.push("targetIndex must be a valid index into outcomeNames");
  }
  if (params.askFor === "forening" && (!params.unionIndices || params.unionIndices.length < 2 || params.unionIndices.length >= params.outcomeNames.length)) {
    issues.push("unionIndices must select at least 2 but not all outcomes");
  }
  return issues;
}

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

/** Complement-based recomputation (1 minus every OTHER outcome's own
 * probability) — a genuinely different mechanism from `buildAnswerKey`'s
 * own direct sum/lookup of the target outcome(s), used only as this
 * family's reference-check oracle. */
function complementBasedProbability(params: FieldTableParams): number {
  const probabilities = params.parts.map((p) => p / params.total);
  const selectedIndices = params.askFor === "enkelt-sandsynlighed" ? [params.targetIndex ?? 0] : (params.unionIndices ?? []);
  const otherSum = probabilities.reduce((sum, p, i) => (selectedIndices.includes(i) ? sum : sum + p), 0);
  return roundTo4(1 - otherSum);
}

const MAX_GENERATION_ATTEMPTS = 20;

export const probabilityFieldTableFamily: ExerciseFamilyDefinition<FieldTableParams, DecimalField> = {
  familyId: "probability.field-table.v1",
  generatorVersion: "probability-field-table-v1",
  supportedLessonCodes: ["HF-MAT-C-22-05", "HF-MAT-C-22-06"],
  requiredConcepts: ["sandsynlighedsfelt", "sandsynlighedstabel", "sandsynligheder-summerer-til-en"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): FieldTableParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("probability.field-table.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyByRecomputation(answerKey.expected, complementBasedProbability(params), 0.0001, "probability.field-table.v1");
  },

  buildPromptDa(params) {
    const rows = params.outcomeNames.map((name, i) => `${name}: ${formatNumberDa(params.parts[i] / params.total)}`).join(", ");
    if (params.askFor === "enkelt-sandsynlighed") {
      const name = params.outcomeNames[params.targetIndex ?? 0];
      return `Et lykkehjul har sandsynlighedsfeltet: ${rows}. Hvad er sandsynligheden for, at hjulet stopper på ${name}?`;
    }
    const names = (params.unionIndices ?? []).map((i) => params.outcomeNames[i]);
    const namesText = names.length === 2 ? `${names[0]} eller ${names[1]}` : `${names.slice(0, -1).join(", ")} eller ${names[names.length - 1]}`;
    return `Et lykkehjul har sandsynlighedsfeltet: ${rows}. Hvad er sandsynligheden for, at hjulet stopper på ${namesText} (husk, at hjulet kun kan stoppe på én farve ad gangen)?`;
  },

  buildAnswerKey(params): DecimalField {
    const probabilities = params.parts.map((p) => p / params.total);
    const expected =
      params.askFor === "enkelt-sandsynlighed" ? probabilities[params.targetIndex ?? 0] : (params.unionIndices ?? []).reduce((sum, i) => sum + probabilities[i], 0);
    return { kind: "decimal", expected: roundTo4(expected), decimalPlaces: 2, absoluteTolerance: 0.001 };
  },

  buildExplanationDa(params) {
    if (params.askFor === "enkelt-sandsynlighed") {
      const name = params.outcomeNames[params.targetIndex ?? 0];
      const p = params.parts[params.targetIndex ?? 0] / params.total;
      return `Sandsynligheden for ${name} læses direkte af tabellen: ${formatNumberDa(p)}.`;
    }
    const indices = params.unionIndices ?? [];
    const names = indices.map((i) => params.outcomeNames[i]);
    const values = indices.map((i) => params.parts[i] / params.total);
    const sum = roundTo4(values.reduce((s, v) => s + v, 0));
    return `De to (eller flere) udfald ${names.join(", ")} kan ikke indtræffe samtidig (hjulet stopper kun på én farve), så vi lægger deres sandsynligheder sammen: ${values.map((v) => formatNumberDa(v)).join(" + ")} = ${formatNumberDa(sum)}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "enkelt-sandsynlighed") return ["Læs udfaldet sammen med tallet lige under det i tabellen."];
    return ["Udfaldene kan ikke indtræffe samtidig, så læg deres sandsynligheder sammen — ikke gange dem."];
  },

  boundaryParams() {
    return [
      { askFor: "enkelt-sandsynlighed", outcomeNames: ["rød", "blå", "grøn"], parts: [5, 3, 2], total: 10, targetIndex: 0 }, // manuscript 22-05: P(rød)=0.5
      { askFor: "forening", outcomeNames: ["rød", "blå", "grøn"], parts: [5, 3, 2], total: 10, unionIndices: [1, 2] }, // manuscript 22-05: P(blå eller grøn)=0.5
      { askFor: "enkelt-sandsynlighed", outcomeNames: ["rød", "blå", "grøn"], parts: [4, 1, 5], total: 10, targetIndex: 1 }, // manuscript 22-06: P(blå)=0.1
      { askFor: "forening", outcomeNames: ["rød", "blå", "grøn"], parts: [4, 1, 5], total: 10, unionIndices: [0, 1] }, // manuscript 22-06: P(rød eller blå)=0.5
    ];
  },
};
