import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * exponential-function.halving-constant.v1 — covers HF-MAT-C-11-16
 * ("Hvad er en halveringskonstant?"), HF-MAT-C-11-17 ("Grafisk
 * bestemmelse...") and HF-MAT-C-11-18 ("Beregning... via
 * log(0,5)/log(a)") together — the mirror image of
 * `exponential-function.doubling-constant.v1` (see that file's own doc
 * comment for the shared design rationale: two templates, not three,
 * since the "concept" and "graphical" abilities reduce to the same
 * gradable question of reading two x-values where the y-value has
 * halved).
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ExponentialHalvingConstantParams =
  | { template: "from-values"; thalf: number; x0: number; y0: number }
  | { template: "formula"; percentSigned: number };

function buildCandidate(rng: Rng): ExponentialHalvingConstantParams {
  if (rng() < 0.5) {
    const thalf = randInt(rng, 1, 6);
    const x0 = randInt(rng, -2, 2);
    // y0 a multiple of 4 so both the first and second halving stay exact integers.
    const y0 = randInt(rng, 1, 10) * 4;
    return { template: "from-values", thalf, x0, y0 };
  }
  let percentSigned = randInt(rng, -40, -1); // halving needs 0<a<1, i.e. decay only
  if (percentSigned === 0) percentSigned = -10;
  return { template: "formula", percentSigned };
}

function validateParams(params: ExponentialHalvingConstantParams): string[] {
  const issues: string[] = [];
  if (params.template === "from-values") {
    if (!Number.isInteger(params.thalf) || params.thalf < 1) issues.push("thalf must be a positive integer");
    if (!Number.isInteger(params.y0) || params.y0 <= 0 || params.y0 % 4 !== 0) issues.push("y0 must be a positive integer, divisible by 4");
  } else {
    if (!Number.isInteger(params.percentSigned) || params.percentSigned >= 0) issues.push("percentSigned must be a negative integer (halving needs decay)");
  }
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export const exponentialFunctionHalvingConstantFamily: ExerciseFamilyDefinition<ExponentialHalvingConstantParams, DecimalField> = {
  familyId: "exponential-function.halving-constant.v1",
  generatorVersion: "exponential-function-halving-constant-v1",
  supportedLessonCodes: ["HF-MAT-C-11-16", "HF-MAT-C-11-17", "HF-MAT-C-11-18"],
  requiredConcepts: ["halveringskonstant-T-en-halv", "T-en-halv-lig-log-en-halv-over-log-a"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialHalvingConstantParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.halving-constant.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.template === "from-values") {
      return verifyNumericExpressionValue(`${params.thalf}`, answerKey.expected, 1e-9);
    }
    // `\log` (LaTeX), not bare "log" — see doubling-constant.v1's own
    // referenceCheck for why bare "log" silently cancels out of a ratio
    // instead of computing an actual logarithm.
    const a = 1 + params.percentSigned / 100;
    return verifyNumericExpressionValue(`\\log(0.5)/\\log(${a})`, answerKey.expected, 0.01);
  },

  buildPromptDa(params) {
    if (params.template === "from-values") {
      const x1 = params.x0;
      const x2 = params.x0 + params.thalf;
      const x3 = params.x0 + 2 * params.thalf;
      return (
        `En aftagende eksponentiel funktion har værdien ${params.y0} ved x=${x1}, ${params.y0 / 2} ved x=${x2}, og ${params.y0 / 4} ved x=${x3}. ` +
        `Bestem halveringskonstanten T₁ᵤ₂.`
      );
    }
    return `En aftagende eksponentiel funktion har en fremskrivningsfaktor svarende til et fald på ${Math.abs(params.percentSigned)} % pr. x-enhed. Bestem halveringskonstanten T₁ᵤ₂ (brug T₁ᵤ₂ = log(0,5)/log(a)). Rund til 2 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.template === "from-values") {
      return { kind: "decimal", expected: params.thalf, decimalPlaces: 0, absoluteTolerance: 0 };
    }
    const a = 1 + params.percentSigned / 100;
    return { kind: "decimal", expected: roundTo2(Math.log(0.5) / Math.log(a)), decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    if (params.template === "from-values") {
      const x1 = params.x0;
      const x2 = params.x0 + params.thalf;
      const x3 = params.x0 + 2 * params.thalf;
      // Parenthesize a negative subtrahend — "5 − -2" reads as a confusing
      // double sign; the established convention here (linear-function-
      // slope.ts/two-point-formula-proof.ts) is "5 − (−2)".
      const x1Sub = x1 < 0 ? `(${x1})` : `${x1}`;
      const x2Sub = x2 < 0 ? `(${x2})` : `${x2}`;
      return (
        `Værdien halveres fra x=${x1} til x=${x2} (${params.y0}→${params.y0 / 2}): T₁ᵤ₂ = ${x2} − ${x1Sub} = ${params.thalf}. ` +
        `Den halveres igen fra x=${x2} til x=${x3} (${params.y0 / 2}→${params.y0 / 4}): T₁ᵤ₂ = ${x3} − ${x2Sub} = ${params.thalf} igen — samme konstant, uanset hvor man starter.`
      );
    }
    const a = 1 + params.percentSigned / 100;
    const Thalf = roundTo2(Math.log(0.5) / Math.log(a));
    return `Fremskrivningsfaktoren er a = ${a.toFixed(2).replace(".", ",")}. T₁ᵤ₂ = log(0,5)/log(a) = log(0,5)/log(${a.toFixed(2).replace(".", ",")}) ≈ ${Thalf.toFixed(2).replace(".", ",")}. Både tæller og nævner er negative (a<1), så resultatet bliver positivt.`;
  },

  buildHintsDa(params) {
    if (params.template === "from-values") return ["Find to x-værdier, hvor den anden funktionsværdi er netop halvdelen af den første, og træk x-værdierne fra hinanden."];
    return ["Find fremskrivningsfaktoren a = 1 + r (r negativ), og beregn T₁ᵤ₂ = log(0,5)/log(a) med et digitalt værktøj."];
  },

  // A plausible specific slip in the "from-values" template: subtracting
  // the Y-values instead of the x-values.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "from-values") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const yDiff = params.y0 / 2; // y0 - y0/2
    if (yDiff === params.thalf) return undefined;
    if (Math.abs(num - yDiff) < 1e-9) {
      return `Det ligner, du har trukket y-værdierne fra hinanden (en ændring i mængde) i stedet for x-værdierne (en afstand på x-aksen). Halveringskonstanten T₁ᵤ₂ er en x-afstand, ikke en mængde.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "from-values", thalf: 4, x0: 0, y0: 160 },
      { template: "formula", percentSigned: -15 },
    ];
  },
};
