import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * exponential-function.doubling-constant.v1 — covers HF-MAT-C-11-13
 * ("Hvad er en fordoblingskonstant?"), HF-MAT-C-11-14 ("Grafisk
 * bestemmelse...") and HF-MAT-C-11-15 ("Beregning... via log(2)/log(a)")
 * together, the same one-family-multiple-facets grouping
 * `linear-function.read-graph.v1` already established for a single
 * concept's distinct reading/computing facets.
 *
 * "from-values" deliberately shows THREE points with two consistent
 * doubling gaps (not just two) — reinforcing HF-MAT-C-11-13's own point
 * that T2 is the SAME regardless of where you start — while the graded
 * question itself is exactly HF-MAT-C-11-14's own "read two x-values
 * where the y-value has doubled, subtract" skill (matching
 * `function-intersection.find-point.v1`'s own established device of
 * STATING already-read values in the prompt text rather than requiring
 * a bespoke new graph-reading widget). "formula" is HF-MAT-C-11-15's own
 * distinct computation via T2=log(2)/log(a).
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ExponentialDoublingConstantParams =
  | { template: "from-values"; t2: number; x0: number; y0: number }
  | { template: "formula"; percentSigned: number };

function buildCandidate(rng: Rng): ExponentialDoublingConstantParams {
  if (rng() < 0.5) {
    const t2 = randInt(rng, 1, 6);
    const x0 = randInt(rng, -2, 2);
    const y0 = randInt(rng, 1, 5) * 10;
    return { template: "from-values", t2, x0, y0 };
  }
  const percentSigned = randInt(rng, 1, 40); // doubling needs a>1, i.e. growth only
  return { template: "formula", percentSigned };
}

function validateParams(params: ExponentialDoublingConstantParams): string[] {
  const issues: string[] = [];
  if (params.template === "from-values") {
    if (!Number.isInteger(params.t2) || params.t2 < 1) issues.push("t2 must be a positive integer");
    if (!Number.isInteger(params.y0) || params.y0 <= 0) issues.push("y0 must be a positive integer");
  } else {
    if (!Number.isInteger(params.percentSigned) || params.percentSigned <= 0) issues.push("percentSigned must be a positive integer (doubling needs growth)");
  }
  return issues;
}

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

export const exponentialFunctionDoublingConstantFamily: ExerciseFamilyDefinition<ExponentialDoublingConstantParams, DecimalField> = {
  familyId: "exponential-function.doubling-constant.v1",
  generatorVersion: "exponential-function-doubling-constant-v1",
  supportedLessonCodes: ["HF-MAT-C-11-13", "HF-MAT-C-11-14", "HF-MAT-C-11-15"],
  requiredConcepts: ["fordoblingskonstant-T2", "T2-lig-log2-over-log-a"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialDoublingConstantParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.doubling-constant.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.template === "from-values") {
      return verifyNumericExpressionValue(`${params.t2}`, answerKey.expected, 1e-9);
    }
    // `\log` (LaTeX), not bare "log" — the compute-engine LaTeX parser has
    // no multi-letter function names without a backslash, so bare "log"
    // parses as three implicitly-multiplied one-letter variables l*o*g,
    // which then cancel out of the ratio entirely (confirmed directly
    // against the parser: "log(2)/log(1.17)" silently evaluates to the
    // nonsense 2/1.17, not an actual logarithm).
    const a = 1 + params.percentSigned / 100;
    return verifyNumericExpressionValue(`\\log(2)/\\log(${a})`, answerKey.expected, 0.01);
  },

  buildPromptDa(params) {
    if (params.template === "from-values") {
      const x1 = params.x0;
      const x2 = params.x0 + params.t2;
      const x3 = params.x0 + 2 * params.t2;
      return (
        `En voksende eksponentiel funktion har værdien ${params.y0} ved x=${x1}, ${2 * params.y0} ved x=${x2}, og ${4 * params.y0} ved x=${x3}. ` +
        `Bestem fordoblingskonstanten T₂.`
      );
    }
    return `En voksende eksponentiel funktion har fremskrivningsfaktoren svarende til en vækst på ${params.percentSigned} % pr. x-enhed. Bestem fordoblingskonstanten T₂ (brug T₂ = log(2)/log(a)). Rund til 2 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.template === "from-values") {
      return { kind: "decimal", expected: params.t2, decimalPlaces: 0, absoluteTolerance: 0 };
    }
    const a = 1 + params.percentSigned / 100;
    return { kind: "decimal", expected: roundTo2(Math.log(2) / Math.log(a)), decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    if (params.template === "from-values") {
      const x1 = params.x0;
      const x2 = params.x0 + params.t2;
      const x3 = params.x0 + 2 * params.t2;
      // Parenthesize a negative subtrahend — "5 − -2" reads as a confusing
      // double sign; the established convention here (linear-function-
      // slope.ts/two-point-formula-proof.ts) is "5 − (−2)".
      const x1Sub = x1 < 0 ? `(${x1})` : `${x1}`;
      const x2Sub = x2 < 0 ? `(${x2})` : `${x2}`;
      return (
        `Værdien fordobles fra x=${x1} til x=${x2} (${params.y0}→${2 * params.y0}): T₂ = ${x2} − ${x1Sub} = ${params.t2}. ` +
        `Den fordobles igen fra x=${x2} til x=${x3} (${2 * params.y0}→${4 * params.y0}): T₂ = ${x3} − ${x2Sub} = ${params.t2} igen — samme konstant, uanset hvor man starter.`
      );
    }
    const a = 1 + params.percentSigned / 100;
    const T2 = roundTo2(Math.log(2) / Math.log(a));
    return `Fremskrivningsfaktoren er a = ${a.toFixed(2).replace(".", ",")}. T₂ = log(2)/log(a) = log(2)/log(${a.toFixed(2).replace(".", ",")}) ≈ ${T2.toFixed(2).replace(".", ",")}.`;
  },

  buildHintsDa(params) {
    if (params.template === "from-values") return ["Find to x-værdier, hvor den anden funktionsværdi er netop dobbelt så stor som den første, og træk x-værdierne fra hinanden."];
    return ["Find fremskrivningsfaktoren a = 1 + r, og beregn T₂ = log(2)/log(a) med et digitalt værktøj."];
  },

  // A plausible specific slip in the "from-values" template: subtracting
  // the Y-values instead of the x-values (confusing the change in
  // quantity with the change in position).
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "from-values") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const yDiff = params.y0; // 2*y0 - y0
    if (yDiff === params.t2) return undefined;
    if (Math.abs(num - yDiff) < 1e-9) {
      return `Det ligner, du har trukket y-værdierne fra hinanden (en ændring i mængde) i stedet for x-værdierne (en afstand på x-aksen). Fordoblingskonstanten T₂ er en x-afstand, ikke en mængde.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "from-values", t2: 2, x0: 0, y0: 50 },
      { template: "formula", percentSigned: 10 },
    ];
  },
};
