import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { pascalRow, factorial } from "@/lib/math/combinatorics";

/**
 * combinatorics.pascals-triangle.v1 — serves HF-MAT-C-21-11 ("Pascals
 * trekant"). Shows row n−1 explicitly and asks for entry r of row n via
 * the ADDITION rule (row[r] = prevRow[r−1] + prevRow[r], edges always 1)
 * — the manuscript's own construction method, not the K(n,r) formula
 * directly (that cross-check is exactly what `referenceCheck` below does
 * independently).
 */

export type PascalsTriangleParams = { n: number; r: number };

/** The raw factorial-ratio formula (n!/(r!·(n−r)!)), computed via the
 * shared `factorial()` helper directly — independent of BOTH this
 * family's own addition-rule construction AND `combinations()`'s own
 * multiplicative shortcut, used only as the reference-check oracle. */
function combinationsViaFactorialRatio(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  return factorial(n) / (factorial(r) * factorial(n - r));
}

function buildCandidate(rng: Rng): PascalsTriangleParams {
  const n = randInt(rng, 3, 7);
  const r = randInt(rng, 0, n);
  return { n, r };
}

function validateParams(params: PascalsTriangleParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.n) || params.n < 1 || params.n > 10) issues.push("n must be a positive integer, kept small enough for a hand-built triangle");
  if (!Number.isInteger(params.r) || params.r < 0 || params.r > params.n) issues.push("r must be an integer with 0 <= r <= n");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const combinatoricsPascalsTriangleFamily: ExerciseFamilyDefinition<PascalsTriangleParams, DecimalField> = {
  familyId: "combinatorics.pascals-triangle.v1",
  generatorVersion: "combinatorics-pascals-triangle-v1",
  supportedLessonCodes: ["HF-MAT-C-21-11"],
  requiredConcepts: ["pascals-trekant", "additionsregel-i-pascals-trekant"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): PascalsTriangleParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("combinatorics.pascals-triangle.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expected = combinationsViaFactorialRatio(params.n, params.r);
    return verifyByRecomputation(answerKey.expected, expected, 0, "combinatorics.pascals-triangle.v1");
  },

  buildPromptDa(params) {
    const { n, r } = params;
    const prevRow = pascalRow(n - 1);
    return `I Pascals trekant er række ${n - 1}: ${prevRow.join(", ")}. Husk reglen: hvert tal (undtagen yderst, som altid er 1) er summen af de to tal, der står skråt ovenover i rækken ovenfor. Hvad er tal nummer ${r} (talt fra 0) i række ${n}?`;
  },

  buildAnswerKey(params): DecimalField {
    const row = pascalRow(params.n);
    return { kind: "decimal", expected: row[params.r], decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const { n, r } = params;
    const prevRow = pascalRow(n - 1);
    const row = pascalRow(n);
    if (r === 0 || r === n) {
      return `Yderst i enhver række står altid 1 (K(${n},${r}) = 1 — der er netop én måde at vælge ${r === 0 ? "nul elementer" : `alle ${n} elementer`}). Kontrol via kombinationsformlen: K(${n},${r}) = ${combinationsViaFactorialRatio(n, r)}.`;
    }
    return `Tal nummer ${r} i række ${n} er summen af tal nummer ${r - 1} og tal nummer ${r} i række ${n - 1}: ${prevRow[r - 1]} + ${prevRow[r]} = ${row[r]}. Kontrol via kombinationsformlen: K(${n},${r}) = ${n}!/(${r}!·(${n - r})!) = ${combinationsViaFactorialRatio(n, r)}.`;
  },

  buildHintsDa(params) {
    if (params.r === 0 || params.r === params.n) return ["Yderst i enhver række af Pascals trekant står altid 1."];
    return ["Læg de to tal sammen, der står skråt ovenover pladsen, du leder efter, i rækken ovenfor."];
  },

  boundaryParams() {
    return [
      { n: 4, r: 2 }, // manuscript 21-11: row 4 = 1,4,6,4,1 → K(4,2)=6
      { n: 5, r: 3 }, // manuscript's own "prøv selv": row 5 = 1,5,10,10,5,1 → K(5,3)=10
      { n: 4, r: 0 }, // edge: always 1
      { n: 4, r: 4 }, // edge: always 1
    ];
  },
};
