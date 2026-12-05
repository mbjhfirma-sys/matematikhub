import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.slope-from-points.v1 — HF-MAT-C-10-02
 * ("Hældningskoefficienten a"). The manuscript's own worked method is
 * exactly "go from one point to another, read the rise over the run" —
 * this generates two concrete points on a line of a KNOWN integer slope
 * (constructed from a, not the other way around, so the slope is always
 * exact, never a messy fraction) and asks the student to recover a.
 *
 * Also supports HF-MAT-C-10-06 ("Beregning af hældningskoefficient ud fra
 * to punkter"): that lesson's own manuscript teaches the identical
 * computation (topunktsformlen a=(y2-y1)/(x2-x1) from two coordinate
 * points), and this family's buildPromptDa/buildExplanationDa already
 * present it exactly that way. Appended at the END of
 * supportedLessonCodes deliberately — computeFamilyContentHash only
 * hashes supportedLessonCodes[0]'s lesson context, so this stays additive
 * and does not disturb the existing HF-MAT-C-10-02 approval.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type SlopeFromPointsParams = { a: number; x1: number; y1: number; x2: number; y2: number };

function buildCandidate(rng: Rng): SlopeFromPointsParams {
  let a = randInt(rng, -5, 5);
  if (a === 0) a = 3;
  const x1 = randInt(rng, -4, 2);
  const dx = randInt(rng, 1, 4);
  const x2 = x1 + dx;
  const y1 = randInt(rng, -10, 10);
  const y2 = y1 + a * dx;
  return { a, x1, y1, x2, y2 };
}

function validateParams(params: SlopeFromPointsParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.x1 === params.x2) issues.push("x1 and x2 must differ");
  if (params.y2 - params.y1 !== params.a * (params.x2 - params.x1)) issues.push("the two points must actually lie on a line with slope a");
  if (Math.abs(params.y1) > 20 || Math.abs(params.y2) > 20) issues.push("coordinates kept small for a readable prompt");
  return issues;
}

export const linearFunctionSlopeFromPointsFamily: ExerciseFamilyDefinition<SlopeFromPointsParams, DecimalField> = {
  familyId: "linear-function.slope-from-points.v1",
  generatorVersion: "linear-function-slope-from-points-v1",
  supportedLessonCodes: ["HF-MAT-C-10-02", "HF-MAT-C-10-06"],
  requiredConcepts: ["haeldningskoefficient", "aendring-pr-x-enhed"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SlopeFromPointsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.slope-from-points.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.y2}-(${params.y1}))/(${params.x2}-(${params.x1}))`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `En lineær funktion går gennem punkterne (${params.x1}, ${params.y1}) og (${params.x2}, ${params.y2}). Bestem hældningskoefficienten a.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.a, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const dy = params.y2 - params.y1;
    const dx = params.x2 - params.x1;
    // Confirmed readability defect: a negative y1/x1 showed as e.g.
    // "(-14 − -8)/(0 − -2)" — the "−" subtraction operator directly
    // touching the subtrahend's own bare "-8" reads as two sign
    // characters in a row. Parenthesizing a negative subtrahend avoids it.
    const y1Display = params.y1 < 0 ? `(${params.y1})` : `${params.y1}`;
    const x1Display = params.x1 < 0 ? `(${params.x1})` : `${params.x1}`;
    return `Hældningskoefficienten er a = (y₂ − y₁)/(x₂ − x₁) = (${params.y2} − ${y1Display})/(${params.x2} − ${x1Display}) = ${dy}/${dx} = ${params.a}.`;
  },

  buildHintsDa() {
    return ["Brug formlen a = (y₂ − y₁)/(x₂ − x₁) — sæt de to punkters koordinater ind."];
  },

  // A plausible specific slip: inverting the fraction (run over rise
  // instead of rise over run). Only reported when that actually gives a
  // different value than the real answer.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const dy = params.y2 - params.y1;
    const dx = params.x2 - params.x1;
    if (dy === 0) return undefined;
    const inverted = dx / dy;
    if (inverted === params.a) return undefined;
    if (Math.abs(num - inverted) < 1e-9) {
      return `Det ligner, du har byttet om på tæller og nævner — det er (y₂ − y₁)/(x₂ − x₁), ikke (x₂ − x₁)/(y₂ − y₁).`;
    }
    return undefined;
  },
};
