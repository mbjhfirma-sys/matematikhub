import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { combinations } from "@/lib/math/combinatorics";

/**
 * combinatorics.combination-formula.v1 — serves HF-MAT-C-21-08 ("Hvad er
 * en kombination?", small n so systematic listing is still tractable) and
 * HF-MAT-C-21-09 ("Kombinationsformlen", the general K(n,r)=n!/(r!(n−r)!)
 * formula at larger n) — same underlying skill (compute K(n,r)), just a
 * different generation range per lesson, same "one shared data shape,
 * lesson-weighted range" precedent used throughout this session.
 */

export type CombinationFormulaParams = { n: number; r: number };

/** Pascal's addition rule (K(n,r)=K(n−1,r−1)+K(n−1,r), K(n,0)=K(n,n)=1),
 * applied recursively — a genuinely different derivation from the shared
 * `combinations()` helper's own multiplicative shortcut, used only as
 * this family's independent reference-check oracle. Recursion depth and
 * branching stay trivial at this family's n (≤12). */
function combinationsViaPascalRecursion(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  return combinationsViaPascalRecursion(n - 1, r - 1) + combinationsViaPascalRecursion(n - 1, r);
}

const RANGE_BY_LESSON: Record<string, { minN: number; maxN: number }> = {
  "HF-MAT-C-21-08": { minN: 3, maxN: 6 }, // small enough that systematic listing is still tractable
  "HF-MAT-C-21-09": { minN: 5, maxN: 12 },
};

function buildCandidate(rng: Rng, range: { minN: number; maxN: number }): CombinationFormulaParams {
  const n = randInt(rng, range.minN, range.maxN);
  const r = randInt(rng, 0, n);
  return { n, r };
}

function validateParams(params: CombinationFormulaParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.n) || params.n < 1 || params.n > 15) issues.push("n must be a positive integer, kept small enough to stay pedagogically meaningful");
  if (!Number.isInteger(params.r) || params.r < 0 || params.r > params.n) issues.push("r must be an integer with 0 <= r <= n");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const combinatoricsCombinationFormulaFamily: ExerciseFamilyDefinition<CombinationFormulaParams, DecimalField> = {
  familyId: "combinatorics.combination-formula.v1",
  generatorVersion: "combinatorics-combination-formula-v1",
  supportedLessonCodes: ["HF-MAT-C-21-08", "HF-MAT-C-21-09"],
  requiredConcepts: ["kombination", "kombinationsformlen", "raekkefoelge-er-ligegyldig"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): CombinationFormulaParams {
    const range = RANGE_BY_LESSON[context.catalogueCode] ?? { minN: 4, maxN: 8 };
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, range);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("combinatorics.combination-formula.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expected = combinationsViaPascalRecursion(params.n, params.r);
    return verifyByRecomputation(answerKey.expected, expected, 0, "combinatorics.combination-formula.v1");
  },

  buildPromptDa(params) {
    return `Du har ${params.n} forskellige elementer og skal vælge ${params.r} af dem, uden at rækkefølgen betyder noget. Find K(${params.n},${params.r}) — antallet af mulige kombinationer.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: combinations(params.n, params.r), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const { n, r } = params;
    if (r === 0 || r === n) {
      return `K(${n},${r}) = 1. ${r === 0 ? `Der er præcis én måde at vælge nul elementer på (det tomme valg)` : `Der er præcis én måde at vælge alle ${n} elementer`} — husk at 0! = 1, hvilket netop er det, der gør formlen til at give 1 her.`;
    }
    const numeratorFactors = Array.from({ length: r }, (_, i) => n - i).join(" · ");
    const result = combinations(n, r);
    return `K(${n},${r}) = ${n}!/(${r}!·(${n}−${r})!). Forkort fakulteterne: tilbage står (${numeratorFactors})/${r}! = ${numeratorFactors} / ${r}! = ${result}.`;
  },

  buildHintsDa(params) {
    if (params.r === 0 || params.r === params.n) return ["K(n,0) og K(n,n) er altid 1 — der er kun én måde at vælge ingenting eller alting."];
    return [`Brug formlen K(n,r) = n!/(r!·(n−r)!), og forkort fakulteterne i stedet for at udregne alle tre fakulteter fuldt ud.`];
  },

  boundaryParams() {
    return [
      { n: 6, r: 3 }, // manuscript 21-09: K(6,3) = 20
      { n: 6, r: 6 }, // edge case: K(n,n) = 1
      { n: 6, r: 0 }, // edge case: K(n,0) = 1
      { n: 5, r: 2 }, // manuscript 21-08/21-10: K(5,2) = 10
    ];
  },
};
