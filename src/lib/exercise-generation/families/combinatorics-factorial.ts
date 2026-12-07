import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { factorial } from "@/lib/math/combinatorics";

/**
 * combinatorics.factorial.v1 — serves HF-MAT-C-21-06 ("Fakultet"): compute
 * n! for small n, including the two definitional edge cases the manuscript
 * dwells on specifically (0!=1, 1!=1 — "der er præcis én måde at placere
 * eller vælge ingen/ét element").
 */

export type FactorialParams = { n: number };

/** Recursive definition (n! = n·(n−1)!, 0!=1) — a genuinely different
 * derivation from the shared `factorial()` helper's own iterative loop,
 * used only as this family's independent reference-check oracle. */
function factorialRecursive(n: number): number {
  return n <= 1 ? 1 : n * factorialRecursive(n - 1);
}

function buildCandidate(rng: Rng): FactorialParams {
  return { n: randInt(rng, 0, 7) };
}

function validateParams(params: FactorialParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.n) || params.n < 0 || params.n > 12) issues.push("n must be a non-negative integer, kept small enough to stay pedagogically meaningful");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const combinatoricsFactorialFamily: ExerciseFamilyDefinition<FactorialParams, DecimalField> = {
  familyId: "combinatorics.factorial.v1",
  generatorVersion: "combinatorics-factorial-v1",
  supportedLessonCodes: ["HF-MAT-C-21-06"],
  requiredConcepts: ["fakultet", "nul-fakultet-er-en"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): FactorialParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("combinatorics.factorial.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expected = factorialRecursive(params.n);
    return verifyByRecomputation(answerKey.expected, expected, 0, "combinatorics.factorial.v1");
  },

  buildPromptDa(params) {
    return `Beregn ${params.n}! (${params.n} fakultet).`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: factorial(params.n), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const { n } = params;
    if (n === 0) return "Per definition er 0! = 1 — der er netop én måde at foretage et tomt valg (vælge eller placere nul elementer) på. Denne definition er netop det, der gør kombinationsformlen til at virke, også når r=0 eller r=n.";
    if (n === 1) return "1! = 1, fordi der kun er én måde at placere ét enkelt element på én plads.";
    const factors = Array.from({ length: n }, (_, i) => n - i).join(" · ");
    return `${n}! betyder produktet af alle hele tal fra 1 til ${n}: ${n}! = ${factors} = ${factorial(n)}.`;
  },

  buildHintsDa(params) {
    if (params.n <= 1) return ["0! og 1! er begge defineret som 1 — det er en definition, ikke noget, man udregner."];
    return [`${params.n}! er produktet af alle hele tal fra 1 til og med ${params.n}.`];
  },

  boundaryParams() {
    return [
      { n: 0 }, // 0! = 1, the definitional edge case
      { n: 1 }, // 1! = 1
      { n: 5 }, // manuscript's own example: 5! = 120
      { n: 3 }, // manuscript's own example: 3! = 6
    ];
  },
};
