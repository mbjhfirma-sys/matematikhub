import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { solveTriangleTask, type TriangleTaskGivens } from "@/lib/validation/triangle-task";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.compute-side-tan.v1 — HF-MAT-C-17-14 ("Beregning af
 * sidelængder med tangens"). Mirrors `triangle-trig.compute-side-
 * sin.v1`/`.compute-side-cos.v1`'s own shape, restricted to tangens
 * (both kateter, no hypotenuse). `buildMisconceptionFeedbackDa` catches
 * the manuscript's own named mistake: multiplying by tan when dividing
 * was required (searching the denominator).
 */

const ANGLE_OPTIONS_DEGREES = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const;

type FindOpposite = { template: "find-opposite"; angleDegrees: number; adjacent: number };
type FindAdjacent = { template: "find-adjacent"; angleDegrees: number; opposite: number };
export type ComputeSideTanParams = FindOpposite | FindAdjacent;

function toGivens(params: ComputeSideTanParams): TriangleTaskGivens {
  if (params.template === "find-opposite") {
    return { rightAngleVertex: "C", givenAngleVertex: "A", givenAngleDegrees: params.angleDegrees, knownSideRole: "adjacent", knownSideValue: params.adjacent, unknownSideRole: "opposite" };
  }
  return { rightAngleVertex: "C", givenAngleVertex: "A", givenAngleDegrees: params.angleDegrees, knownSideRole: "opposite", knownSideValue: params.opposite, unknownSideRole: "adjacent" };
}

function expectedValue(params: ComputeSideTanParams): number {
  const sides = solveTriangleTask(toGivens(params));
  if (!sides) throw new Error("expectedValue called with unsolvable params — validateParams should have caught this first");
  return params.template === "find-opposite" ? sides.opposite : sides.adjacent;
}

function buildCandidate(rng: Rng): ComputeSideTanParams {
  const angleDegrees = pick(rng, ANGLE_OPTIONS_DEGREES);
  if (rng() < 0.5) return { template: "find-opposite", angleDegrees, adjacent: randInt(rng, 4, 25) };
  return { template: "find-adjacent", angleDegrees, opposite: randInt(rng, 4, 25) };
}

function validateParams(params: ComputeSideTanParams): string[] {
  const issues: string[] = [];
  if (!(params.angleDegrees > 0 && params.angleDegrees < 90)) issues.push("angleDegrees must be strictly between 0 and 90");
  const value = params.template === "find-opposite" ? params.adjacent : params.opposite;
  if (!(value > 0)) issues.push("the known side value must be positive");
  if (!solveTriangleTask(toGivens(params))) issues.push("the given angle and side do not determine a valid triangle");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigComputeSideTanFamily: ExerciseFamilyDefinition<ComputeSideTanParams, DecimalField> = {
  familyId: "triangle-trig.compute-side-tan.v1",
  generatorVersion: "triangle-trig-compute-side-tan-v1",
  supportedLessonCodes: ["HF-MAT-C-17-14"],
  requiredConcepts: ["tangens-beregn-modstaaende-eller-hosliggende"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ComputeSideTanParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.compute-side-tan.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const tanTheta = Math.tan((params.angleDegrees * Math.PI) / 180);
    const expected = params.template === "find-opposite" ? params.adjacent * tanTheta : params.opposite / tanTheta;
    // Same rounding-aware tolerance fix as compute-side-sin.v1's own
    // (see its comment) — buildAnswerKey rounds to 2 decimals, so the
    // tolerance here must absorb that, not a tiny relative-error margin.
    return verifyByRecomputation(answerKey.expected, expected, 0.01, "triangle-trig.compute-side-tan.v1");
  },

  buildPromptDa(params) {
    if (params.template === "find-opposite") {
      return `I en retvinklet trekant er vinkel A=${params.angleDegrees}° og den hosliggende katete b=${formatNumberDa(params.adjacent)} cm. Find den modstående katete a. (afrund til 2 decimaler)`;
    }
    return `I en retvinklet trekant er vinkel A=${params.angleDegrees}° og den modstående katete a=${formatNumberDa(params.opposite)} cm. Find den hosliggende katete b. (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(expectedValue(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const tanTheta = Math.tan((params.angleDegrees * Math.PI) / 180);
    const tanRounded = formatNumberDa(Math.round(tanTheta * 1000) / 1000);
    const raw = expectedValue(params);
    const expected = formatNumberDa(Math.round(raw * 100) / 100);
    // "=" for a genuinely exact result (e.g. tan(45°)=1 makes every
    // instance at that angle exact), "≈" only when actually rounded.
    const sign = Number.isInteger(Math.round(raw * 1e6) / 1e6) ? "=" : "≈";
    if (params.template === "find-opposite") {
      return `tan(A) = a/b, så a = b·tan(A) = ${formatNumberDa(params.adjacent)}·tan(${params.angleDegrees}°) = ${formatNumberDa(params.adjacent)}·${tanRounded} ${sign} ${expected} cm.`;
    }
    return `tan(A) = a/b, så b = a/tan(A) = ${formatNumberDa(params.opposite)}/tan(${params.angleDegrees}°) = ${formatNumberDa(params.opposite)}/${tanRounded} ${sign} ${expected} cm.`;
  },

  buildHintsDa(params) {
    return [params.template === "find-opposite" ? "Gang den hosliggende katete med tan(A)." : "Divider den modstående katete med tan(A)."];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "find-adjacent" || typeof studentValue !== "number") return undefined;
    const tanTheta = Math.tan((params.angleDegrees * Math.PI) / 180);
    const wrongMultiplied = params.opposite * tanTheta;
    const correct = params.opposite / tanTheta;
    if (Math.abs(studentValue - wrongMultiplied) < 0.5 && Math.abs(wrongMultiplied - correct) > 0.5) {
      return `Det ser ud, som om du har GANGET med tan(${params.angleDegrees}°) i stedet for at DIVIDERE — her søger du nævneren (den hosliggende katete), så du skal dividere: b = a/tan(A).`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "find-opposite", angleDegrees: 45, adjacent: 9 }, // manuscript: a=9 (equal legs at 45°)
      { template: "find-adjacent", angleDegrees: 60, opposite: 16 }, // tan(60°)≈1,73 — exercises the "divide, don't multiply" direction at a tan>1 angle
    ];
  },
};
