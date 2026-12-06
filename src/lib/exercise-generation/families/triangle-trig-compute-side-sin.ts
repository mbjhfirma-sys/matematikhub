import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { solveTriangleTask, type TriangleTaskGivens } from "@/lib/validation/triangle-task";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.compute-side-sin.v1 — HF-MAT-C-17-12 ("Beregning af
 * sidelængder med sinus"). The isolated "apply sinus" calculation skill
 * (the function is already given/chosen) — distinct from HF-MAT-C-17-07's
 * own full identify->choose->calculate flow. Reuses `solveTriangleTask`
 * from the shared validation module for the arithmetic, presented
 * through the plain `"numeric"` widget (a single computed answer, no
 * multi-step UI needed). Two templates straight from the manuscript's
 * own two directions: find the opposite leg (multiply), find the
 * hypotenuse (divide).
 */

const ANGLE_OPTIONS_DEGREES = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const;

type FindOpposite = { template: "find-opposite"; angleDegrees: number; hypotenuse: number };
type FindHypotenuse = { template: "find-hypotenuse"; angleDegrees: number; opposite: number };
export type ComputeSideSinParams = FindOpposite | FindHypotenuse;

function toGivens(params: ComputeSideSinParams): TriangleTaskGivens {
  if (params.template === "find-opposite") {
    return { rightAngleVertex: "C", givenAngleVertex: "A", givenAngleDegrees: params.angleDegrees, knownSideRole: "hypotenuse", knownSideValue: params.hypotenuse, unknownSideRole: "opposite" };
  }
  return { rightAngleVertex: "C", givenAngleVertex: "A", givenAngleDegrees: params.angleDegrees, knownSideRole: "opposite", knownSideValue: params.opposite, unknownSideRole: "hypotenuse" };
}

function expectedValue(params: ComputeSideSinParams): number {
  const sides = solveTriangleTask(toGivens(params));
  if (!sides) throw new Error("expectedValue called with unsolvable params — validateParams should have caught this first");
  return params.template === "find-opposite" ? sides.opposite : sides.hypotenuse;
}

function buildCandidate(rng: Rng): ComputeSideSinParams {
  const angleDegrees = pick(rng, ANGLE_OPTIONS_DEGREES);
  if (rng() < 0.5) return { template: "find-opposite", angleDegrees, hypotenuse: randInt(rng, 4, 30) };
  return { template: "find-hypotenuse", angleDegrees, opposite: randInt(rng, 3, 25) };
}

function validateParams(params: ComputeSideSinParams): string[] {
  const issues: string[] = [];
  if (!(params.angleDegrees > 0 && params.angleDegrees < 90)) issues.push("angleDegrees must be strictly between 0 and 90");
  const value = params.template === "find-opposite" ? params.hypotenuse : params.opposite;
  if (!(value > 0)) issues.push("the known side value must be positive");
  if (!solveTriangleTask(toGivens(params))) issues.push("the given angle and side do not determine a valid triangle");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigComputeSideSinFamily: ExerciseFamilyDefinition<ComputeSideSinParams, DecimalField> = {
  familyId: "triangle-trig.compute-side-sin.v1",
  generatorVersion: "triangle-trig-compute-side-sin-v1",
  supportedLessonCodes: ["HF-MAT-C-17-12"],
  requiredConcepts: ["sinus-beregn-modstaaende-eller-hypotenuse"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ComputeSideSinParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.compute-side-sin.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const sinTheta = Math.sin((params.angleDegrees * Math.PI) / 180);
    const expected = params.template === "find-opposite" ? params.hypotenuse * sinTheta : params.opposite / sinTheta;
    // Tolerance must absorb buildAnswerKey's own 2-decimal rounding (up
    // to 0.005), not a tiny relative-error margin — that tiny margin is
    // only correct against an UNROUNDED stored value, which this
    // family's own answer key (unlike triangle-task.ts's own
    // unrounded unknownValue) deliberately is not.
    return verifyByRecomputation(answerKey.expected, expected, 0.01, "triangle-trig.compute-side-sin.v1");
  },

  buildPromptDa(params) {
    if (params.template === "find-opposite") {
      return `I en retvinklet trekant er vinkel A=${params.angleDegrees}° og hypotenusen c=${formatNumberDa(params.hypotenuse)} cm. Find den modstående katete a. (afrund til 2 decimaler)`;
    }
    return `I en retvinklet trekant er vinkel A=${params.angleDegrees}° og den modstående katete a=${formatNumberDa(params.opposite)} cm. Find hypotenusen c. (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(expectedValue(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const sinTheta = Math.sin((params.angleDegrees * Math.PI) / 180);
    const sinRounded = formatNumberDa(Math.round(sinTheta * 1000) / 1000);
    const raw = expectedValue(params);
    const expected = formatNumberDa(Math.round(raw * 100) / 100);
    // "=" for a genuinely exact result (e.g. sin(30°)=0,5 makes every
    // instance at that angle exact), "≈" only when the result is
    // actually rounded — same distinction HF-MAT-C-16's own families
    // already draw for √ results, now applied to sin/cos/tan ones too.
    const sign = Number.isInteger(Math.round(raw * 1e6) / 1e6) ? "=" : "≈";
    if (params.template === "find-opposite") {
      return `sin(A) = a/c, så a = c·sin(A) = ${formatNumberDa(params.hypotenuse)}·sin(${params.angleDegrees}°) = ${formatNumberDa(params.hypotenuse)}·${sinRounded} ${sign} ${expected} cm.`;
    }
    return `sin(A) = a/c, så c = a/sin(A) = ${formatNumberDa(params.opposite)}/sin(${params.angleDegrees}°) = ${formatNumberDa(params.opposite)}/${sinRounded} ${sign} ${expected} cm.`;
  },

  buildHintsDa(params) {
    return [params.template === "find-opposite" ? "Gang hypotenusen med sin(A)." : "Divider den modstående katete med sin(A)."];
  },

  boundaryParams() {
    return [
      { template: "find-opposite", angleDegrees: 30, hypotenuse: 24 }, // manuscript: a=12
      { template: "find-hypotenuse", angleDegrees: 30, opposite: 7 }, // manuscript: c=14
    ];
  },
};
