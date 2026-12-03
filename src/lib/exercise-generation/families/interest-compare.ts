import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * interest-compare.two-accounts.v1 — HF-MAT-C-08-10 ("Sammenligning af to
 * opsparinger"). Konto B always starts smaller than konto A but grows at
 * a strictly higher rate, so B eventually overtakes A (true for any such
 * pair — a higher fremskrivningsfaktor always wins in the long run). The
 * crossover year the exercise asks for is never assumed from the
 * parameters: `validateParams` recomputes it with the same year-by-year
 * loop the explanation shows, and rejects any candidate where that
 * recomputed year does not match `targetN`.
 */

function amountAfter(start: number, percent: number, n: number): number {
  return start * Math.pow(1 + percent / 100, n);
}

/** First year n >= 1 where B's capital exceeds A's, given B starts below
 * A but grows faster. Capped at 50 years as a sanity bound. */
function firstOvertakeYear(A0: number, rA: number, B0: number, rB: number): number {
  let n = 0;
  while (!(amountAfter(B0, rB, n) > amountAfter(A0, rA, n)) && n < 50) {
    n++;
  }
  return n;
}

export type InterestCompareTwoAccountsParams = { A0: number; rA: number; B0: number; rB: number; targetN: number };

function buildCandidate(rng: Rng): InterestCompareTwoAccountsParams {
  const A0 = randInt(rng, 5, 20) * 100;
  const rA = randInt(rng, 2, 8);
  const B0 = A0 - randInt(rng, 1, 15) * 10;
  const rB = rA + randInt(rng, 3, 10);
  const targetN = firstOvertakeYear(A0, rA, B0, rB);
  return { A0, rA, B0, rB, targetN };
}

function validateParams(params: InterestCompareTwoAccountsParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.A0) || params.A0 <= 0) issues.push("A0 must be a positive integer");
  if (!Number.isInteger(params.B0) || params.B0 <= 0) issues.push("B0 must be a positive integer");
  if (params.B0 >= params.A0) issues.push("B0 must start below A0 for the comparison to be meaningful");
  if (!Number.isInteger(params.rA) || params.rA <= 0) issues.push("rA must be a positive integer");
  if (!Number.isInteger(params.rB) || params.rB <= params.rA) issues.push("rB must be a greater positive integer than rA");
  if (!Number.isInteger(params.targetN) || params.targetN < 1 || params.targetN > 12) issues.push("targetN must be a reasonable positive integer (at most 12 years)");
  const computedN = firstOvertakeYear(params.A0, params.rA, params.B0, params.rB);
  if (computedN !== params.targetN) issues.push("targetN must be the true first year B overtakes A");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 30;

export const interestCompareTwoAccountsFamily: ExerciseFamilyDefinition<InterestCompareTwoAccountsParams, DecimalField> = {
  familyId: "interest-compare.two-accounts.v1",
  generatorVersion: "interest-compare-two-accounts-v1",
  supportedLessonCodes: ["HF-MAT-C-08-10"],
  requiredConcepts: ["sammenligning-af-to-kapitalmodeller"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestCompareTwoAccountsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-compare.two-accounts.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const prevA = params.A0 * Math.pow(1 + params.rA / 100, params.targetN - 1);
    const prevB = params.B0 * Math.pow(1 + params.rB / 100, params.targetN - 1);
    const nowA = params.A0 * Math.pow(1 + params.rA / 100, params.targetN);
    const nowB = params.B0 * Math.pow(1 + params.rB / 100, params.targetN);
    if (prevB > prevA) return { ok: false, detail: `B already exceeds A before targetN=${params.targetN} (prevA=${prevA}, prevB=${prevB})` };
    if (!(nowB > nowA)) return { ok: false, detail: `B has not yet overtaken A at targetN=${params.targetN} (nowA=${nowA}, nowB=${nowB})` };
    return verifyByRecomputation(answerKey.expected, params.targetN, 0, "interest-compare.two-accounts boundary check");
  },

  buildPromptDa(params) {
    return `Konto A starter med ${formatKr(params.A0)} og får ${params.rA} % i rente om året. Konto B starter med ${formatKr(params.B0)} og får ${params.rB} % i rente om året. Efter hvor mange hele år har konto B for første gang overhalet konto A?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.targetN, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const prevA = amountAfter(params.A0, params.rA, params.targetN - 1);
    const prevB = amountAfter(params.B0, params.rB, params.targetN - 1);
    const nowA = amountAfter(params.A0, params.rA, params.targetN);
    const nowB = amountAfter(params.B0, params.rB, params.targetN);
    const continuousN = Math.log(params.A0 / params.B0) / Math.log((1 + params.rB / 100) / (1 + params.rA / 100));
    // Displayed factors rounded — same floating-point artifact class as
    // interest-formula.capital-growth.v1 (e.g. rB=14 would otherwise
    // show "1,1400000000000001"); the unrounded values above still drive
    // continuousN and the actual amount computations.
    const factorA = Math.round((1 + params.rA / 100) * 100) / 100;
    const factorB = Math.round((1 + params.rB / 100) * 100) / 100;
    return `Opstil A(n) = ${params.A0}·${formatNumberDa(factorA)}ⁿ og B(n) = ${params.B0}·${formatNumberDa(factorB)}ⁿ. Den matematiske (kontinuerlige) skæring ligger ved n ≈ ${continuousN.toFixed(2).replace(".", ",")}. Efter ${params.targetN - 1} år har A stadig flest penge: A=${formatKr(prevA)} mod B=${formatKr(prevB)} Efter ${params.targetN} år er B størst: A=${formatKr(nowA)} mod B=${formatKr(nowB)} Da renten kun tilskrives ved hele år, er ${params.targetN} det første faktiske tidspunkt, hvor konto B har overhalet konto A.`;
  },

  buildHintsDa() {
    return ["Opstil en kapitalformel for hver konto, og beregn deres værdi år for år, indtil konto B for første gang er størst."];
  },
};
