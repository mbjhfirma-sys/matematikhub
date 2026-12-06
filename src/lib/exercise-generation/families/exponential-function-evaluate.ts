import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * exponential-function.evaluate.v1 — HF-MAT-C-11-06 ("Beregning af
 * funktionsværdier"). The manuscript's own central point is computing
 * the POWER first (a^x), then multiplying by b — never "b·a·x" (gang
 * faktoren med antallet, i stedet for at opløfte den i antallet), which
 * is the specific, named, plausible mistake this family's own
 * misconception hook targets. Money framing throughout, matching both of
 * the manuscript's own worked examples (an opsparing, a maskine) — the
 * same style chapter 08's interest families already use, but this
 * family is NOT a supportedLessonCodes extension of any of them (their
 * own prompts are hardwired to "rente"/"kapital" vocabulary, this
 * lesson's manuscript is generic "vokser/mister værdi med X % pr.
 * enhed").
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ExponentialEvaluateParams = { b: number; percentSigned: number; x: number };

function buildCandidate(rng: Rng): ExponentialEvaluateParams {
  const b = randInt(rng, 2, 50) * 100;
  let percentSigned = randInt(rng, -30, 30);
  if (percentSigned === 0) percentSigned = 10;
  const x = randInt(rng, 1, 4);
  return { b, percentSigned, x };
}

function validateParams(params: ExponentialEvaluateParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.b) || params.b <= 0) issues.push("b must be a positive integer");
  if (!Number.isInteger(params.percentSigned) || params.percentSigned === 0 || params.percentSigned <= -100) issues.push("percentSigned must be a non-zero integer greater than -100");
  if (!Number.isInteger(params.x) || params.x < 1) issues.push("x must be a positive integer");
  return issues;
}

function roundToOere(value: number): number {
  return Math.round(value * 100) / 100;
}

// (1 + percentSigned/100) is not always exactly representable in binary
// floating point (e.g. percent=14 produces 1.1400000000000001) — same
// fix as interest-formula.capital-growth.v1's own identical issue.
function displayFactor(percentSigned: number): number {
  return Math.round((1 + percentSigned / 100) * 100) / 100;
}

export const exponentialFunctionEvaluateFamily: ExerciseFamilyDefinition<ExponentialEvaluateParams, DecimalField> = {
  familyId: "exponential-function.evaluate.v1",
  generatorVersion: "exponential-function-evaluate-v1",
  supportedLessonCodes: ["HF-MAT-C-11-06"],
  requiredConcepts: ["indsaet-x-som-eksponent", "beregn-potens-foerst"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialEvaluateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.evaluate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Recomputes via Math.exp(x*ln(a)) instead of Math.pow — a genuinely
  // different standard-library code path, same discipline
  // interest-formula.capital-growth.v1 already established.
  referenceCheck(params, answerKey) {
    const a = 1 + params.percentSigned / 100;
    const viaLog = params.b * Math.exp(params.x * Math.log(a));
    return verifyByRecomputation(answerKey.expected, roundToOere(viaLog), 0.01, "exponential-function.evaluate.v1");
  },

  buildPromptDa(params) {
    const changeWord = params.percentSigned > 0 ? "vokser" : "mister";
    return `En størrelse på ${formatKr(params.b)} ${changeWord} ${Math.abs(params.percentSigned)} % af sin værdi pr. x-enhed. Bestem funktionsværdien f(${params.x}).`;
  },

  buildAnswerKey(params): DecimalField {
    const a = 1 + params.percentSigned / 100;
    return { kind: "decimal", expected: roundToOere(params.b * Math.pow(a, params.x)), decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const a = 1 + params.percentSigned / 100;
    const factorDisplay = formatNumberDa(displayFactor(params.percentSigned));
    const result = roundToOere(params.b * Math.pow(a, params.x));
    return `Forskriften er f(x) = ${formatKr(params.b)}·${factorDisplay}^x. Beregn FØRST potensen: ${factorDisplay}^${params.x} ≈ ${Math.pow(a, params.x).toFixed(6).replace(".", ",")}. Gang DEREFTER med ${formatKr(params.b)}: f(${params.x}) = ${formatKr(result)}`;
  },

  buildHintsDa(params) {
    return [`Indsæt x = ${params.x} som EKSPONENT i forskriften f(x) = b·a^x, beregn potensen først, og gang derefter med b.`];
  },

  // The lesson's own named mistake: multiplying b by a and by x (b·a·x)
  // instead of raising a to the power x (b·a^x).
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const a = 1 + params.percentSigned / 100;
    const correct = roundToOere(params.b * Math.pow(a, params.x));
    const multipliedInstead = roundToOere(params.b * a * params.x);
    if (multipliedInstead === correct) return undefined;
    if (Math.abs(num - multipliedInstead) < 1e-9) {
      return `Det ligner, du har ganget b·a·${params.x} (gange faktoren med antallet) i stedet for at opløfte faktoren i x: f(x) = b·a^x betyder, at a skal OPLØFTES i x, ikke ganges med x.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { b: 200, percentSigned: -99, x: 1 },
      { b: 100, percentSigned: 10, x: 4 },
    ];
  },
};
