import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { factorial, combinations, permutations } from "@/lib/math/combinatorics";

/**
 * combinatorics.permutation-vs-combination.v1 — serves HF-MAT-C-21-07
 * ("Rækkefølgens betydning"). The manuscript's own core point: for the
 * SAME n and r, the ORDERED count (roles — formand/næstformand) is
 * exactly r! times the UNORDERED count (a plain udvalg) — "seks er
 * præcis halvdelen af tolv" for n=4,r=2. Both branches draw the same
 * n,r so a student sees the two numbers side by side across repeated
 * practice, not just in isolation.
 */

const ASK_FOR_VALUES = ["ordnet", "kombination"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

export type PermutationVsCombinationParams = { n: number; r: number; askFor: AskFor };

function buildCandidate(rng: Rng): PermutationVsCombinationParams {
  const n = randInt(rng, 4, 7);
  // r kept to 2-3 (not up to n−1) so the ordered-count product stays a
  // short, manuscript-scale multiplication (2-3 factors), not a near-full
  // factorial — this lesson is about the ordered/unordered CONTRAST, not
  // about crunching a long product.
  const r = randInt(rng, 2, Math.min(3, n - 1));
  const askFor = pick(rng, ASK_FOR_VALUES);
  return { n, r, askFor };
}

function validateParams(params: PermutationVsCombinationParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.n) || params.n < 2) issues.push("n must be an integer >= 2");
  if (!Number.isInteger(params.r) || params.r < 1 || params.r >= params.n) issues.push("r must be an integer with 1 <= r < n");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const combinatoricsPermutationVsCombinationFamily: ExerciseFamilyDefinition<PermutationVsCombinationParams, DecimalField> = {
  familyId: "combinatorics.permutation-vs-combination.v1",
  generatorVersion: "combinatorics-permutation-vs-combination-v1",
  supportedLessonCodes: ["HF-MAT-C-21-07"],
  requiredConcepts: ["raekkefoelgens-betydning", "ordnet-valg-vs-udvalg"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): PermutationVsCombinationParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("combinatorics.permutation-vs-combination.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent derivations, each a DIFFERENT code path than the one
    // buildAnswerKey used: the raw factorial ratio for "ordnet" (not the
    // multiplicative `permutations()` loop), and the multiplicative
    // `combinations()` shortcut for "kombination" (not "ordered count
    // divided by r!", which is exactly what buildAnswerKey itself computes).
    const expected = params.askFor === "ordnet" ? factorial(params.n) / factorial(params.n - params.r) : combinations(params.n, params.r);
    return verifyByRecomputation(answerKey.expected, expected, 0, "combinatorics.permutation-vs-combination.v1");
  },

  buildPromptDa(params) {
    const { n, r } = params;
    if (params.askFor === "ordnet") {
      return `${n} personer stiller op til ${r} forskellige, navngivne roller (fx formand, næstformand, ...). Hver person kan højst få én rolle. Hvor mange forskellige fordelinger af rollerne er der? (her betyder rækkefølgen/rollen noget)`;
    }
    return `Blandt ${n} personer skal der vælges et udvalg på ${r} personer, der alle har SAMME rolle. Hvor mange forskellige udvalg er der? (her betyder rækkefølgen ikke noget)`;
  },

  buildAnswerKey(params): DecimalField {
    const expected = params.askFor === "ordnet" ? permutations(params.n, params.r) : permutations(params.n, params.r) / factorial(params.r);
    return { kind: "decimal", expected, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const { n, r } = params;
    const ordered = permutations(n, r);
    if (params.askFor === "ordnet") {
      const factors = Array.from({ length: r }, (_, i) => n - i).join(" · ");
      return `Første rolle kan gives til én af ${n} personer, næste rolle til én af de resterende, og så videre. Multiplikationsprincippet giver ${factors} = ${ordered} forskellige fordelinger.`;
    }
    return `Vi tæller først de ORDNEDE fordelinger, som ovenfor: ${ordered}. Men her har alle ${r} personer SAMME rolle, så hver gruppe på ${r} personer er blevet talt ${r}! = ${factorial(r)} gange (én gang for hver rækkefølge, de kunne stå i). Vi dividerer: ${ordered}/${factorial(r)} = ${ordered / factorial(r)} forskellige udvalg.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "ordnet") return ["Brug multiplikationsprincippet: én mulighed mindre for hver rolle, der allerede er uddelt."];
    return ["Find først det ORDNEDE antal (som hvis rollerne betød noget), og dividér derefter med r!, fordi hver gruppe er talt r! gange for mange."];
  },

  boundaryParams() {
    return [
      { n: 4, r: 2, askFor: "ordnet" }, // manuscript 21-07: 4·3 = 12
      { n: 4, r: 2, askFor: "kombination" }, // manuscript 21-07: 12/2 = 6
      { n: 5, r: 2, askFor: "ordnet" }, // manuscript 21-07's own "prøv selv": 5·4 = 20
      { n: 5, r: 2, askFor: "kombination" }, // manuscript: 20/2 = 10
    ];
  },
};
