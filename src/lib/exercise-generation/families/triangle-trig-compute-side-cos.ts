import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { solveTriangleTask, type TriangleTaskGivens } from "@/lib/validation/triangle-task";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.compute-side-cos.v1 — HF-MAT-C-17-13 ("Beregning af
 * sidelængder med cosinus"). Mirrors `triangle-trig.compute-side-
 * sin.v1`'s own shape exactly, restricted to cosinus (hosliggende
 * katete <-> hypotenuse).
 */

const ANGLE_OPTIONS_DEGREES = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const;

type FindAdjacent = { template: "find-adjacent"; angleDegrees: number; hypotenuse: number };
type FindHypotenuse = { template: "find-hypotenuse"; angleDegrees: number; adjacent: number };
export type ComputeSideCosParams = FindAdjacent | FindHypotenuse;

function toGivens(params: ComputeSideCosParams): TriangleTaskGivens {
  if (params.template === "find-adjacent") {
    return { rightAngleVertex: "C", givenAngleVertex: "A", givenAngleDegrees: params.angleDegrees, knownSideRole: "hypotenuse", knownSideValue: params.hypotenuse, unknownSideRole: "adjacent" };
  }
  return { rightAngleVertex: "C", givenAngleVertex: "A", givenAngleDegrees: params.angleDegrees, knownSideRole: "adjacent", knownSideValue: params.adjacent, unknownSideRole: "hypotenuse" };
}

function expectedValue(params: ComputeSideCosParams): number {
  const sides = solveTriangleTask(toGivens(params));
  if (!sides) throw new Error("expectedValue called with unsolvable params — validateParams should have caught this first");
  return params.template === "find-adjacent" ? sides.adjacent : sides.hypotenuse;
}

function buildCandidate(rng: Rng): ComputeSideCosParams {
  const angleDegrees = pick(rng, ANGLE_OPTIONS_DEGREES);
  if (rng() < 0.5) return { template: "find-adjacent", angleDegrees, hypotenuse: randInt(rng, 4, 30) };
  return { template: "find-hypotenuse", angleDegrees, adjacent: randInt(rng, 3, 25) };
}

function validateParams(params: ComputeSideCosParams): string[] {
  const issues: string[] = [];
  if (!(params.angleDegrees > 0 && params.angleDegrees < 90)) issues.push("angleDegrees must be strictly between 0 and 90");
  const value = params.template === "find-adjacent" ? params.hypotenuse : params.adjacent;
  if (!(value > 0)) issues.push("the known side value must be positive");
  if (!solveTriangleTask(toGivens(params))) issues.push("the given angle and side do not determine a valid triangle");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigComputeSideCosFamily: ExerciseFamilyDefinition<ComputeSideCosParams, DecimalField> = {
  familyId: "triangle-trig.compute-side-cos.v1",
  generatorVersion: "triangle-trig-compute-side-cos-v1",
  supportedLessonCodes: ["HF-MAT-C-17-13"],
  requiredConcepts: ["cosinus-beregn-hosliggende-eller-hypotenuse"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ComputeSideCosParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.compute-side-cos.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const cosTheta = Math.cos((params.angleDegrees * Math.PI) / 180);
    const expected = params.template === "find-adjacent" ? params.hypotenuse * cosTheta : params.adjacent / cosTheta;
    // Same rounding-aware tolerance fix as compute-side-sin.v1's own
    // (see its comment) — buildAnswerKey rounds to 2 decimals, so the
    // tolerance here must absorb that, not a tiny relative-error margin.
    return verifyByRecomputation(answerKey.expected, expected, 0.01, "triangle-trig.compute-side-cos.v1");
  },

  buildPromptDa(params) {
    if (params.template === "find-adjacent") {
      return `I en retvinklet trekant er vinkel A=${params.angleDegrees}° og hypotenusen c=${formatNumberDa(params.hypotenuse)} cm. Find den hosliggende katete b. (afrund til 2 decimaler)`;
    }
    return `I en retvinklet trekant er vinkel A=${params.angleDegrees}° og den hosliggende katete b=${formatNumberDa(params.adjacent)} cm. Find hypotenusen c. (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(expectedValue(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const cosTheta = Math.cos((params.angleDegrees * Math.PI) / 180);
    const cosRounded = formatNumberDa(Math.round(cosTheta * 1000) / 1000);
    const raw = expectedValue(params);
    const expected = formatNumberDa(Math.round(raw * 100) / 100);
    // "=" for a genuinely exact result (e.g. cos(60°)=0,5 makes every
    // instance at that angle exact), "≈" only when actually rounded.
    const sign = Number.isInteger(Math.round(raw * 1e6) / 1e6) ? "=" : "≈";
    if (params.template === "find-adjacent") {
      return `cos(A) = b/c, så b = c·cos(A) = ${formatNumberDa(params.hypotenuse)}·cos(${params.angleDegrees}°) = ${formatNumberDa(params.hypotenuse)}·${cosRounded} ${sign} ${expected} cm.`;
    }
    return `cos(A) = b/c, så c = b/cos(A) = ${formatNumberDa(params.adjacent)}/cos(${params.angleDegrees}°) = ${formatNumberDa(params.adjacent)}/${cosRounded} ${sign} ${expected} cm.`;
  },

  buildHintsDa(params) {
    return [params.template === "find-adjacent" ? "Gang hypotenusen med cos(A)." : "Divider den hosliggende katete med cos(A)."];
  },

  boundaryParams() {
    return [
      { template: "find-adjacent", angleDegrees: 60, hypotenuse: 8 }, // manuscript: b=4
      { template: "find-hypotenuse", angleDegrees: 60, adjacent: 6 }, // manuscript: c=12
    ];
  },
};
