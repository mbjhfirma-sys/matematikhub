import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.inverse-sin.v1 — HF-MAT-C-17-15 ("Beregning af vinkler
 * med invers sinus"). A = sin⁻¹(opposite/hypotenuse). Genuinely new
 * arithmetic for this chapter (no existing family computes an inverse
 * trig angle) — verified directly against plain `Math.asin`
 * (radians->degrees), the same "second oracle via raw JS Math, not the
 * LaTeX CAS parser" pattern `triangle-task.sin.right-triangle.v1`'s own
 * `referenceCheck` already established for this exact domain.
 * `validateParams` enforces opposite<hypotenuse — the manuscript's own
 * named safeguard (a ratio ≥1 cannot be a spids vinkel's sinus).
 */

export type InverseSinParams = { opposite: number; hypotenuse: number };

function angleDegrees(params: InverseSinParams): number {
  return (Math.asin(params.opposite / params.hypotenuse) * 180) / Math.PI;
}

function buildCandidate(rng: Rng): InverseSinParams {
  const hypotenuse = randInt(rng, 5, 30);
  const opposite = randInt(rng, 2, hypotenuse - 1);
  return { opposite, hypotenuse };
}

function validateParams(params: InverseSinParams): string[] {
  const issues: string[] = [];
  if (!(params.opposite > 0)) issues.push("opposite must be positive");
  if (!(params.hypotenuse > params.opposite)) issues.push("hypotenuse must be strictly greater than opposite — sin(A)<1 for a spids vinkel");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigInverseSinFamily: ExerciseFamilyDefinition<InverseSinParams, DecimalField> = {
  familyId: "triangle-trig.inverse-sin.v1",
  generatorVersion: "triangle-trig-inverse-sin-v1",
  supportedLessonCodes: ["HF-MAT-C-17-15"],
  requiredConcepts: ["invers-sinus-arcsin"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InverseSinParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.inverse-sin.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Back-substitution, not a second call to the same `angleDegrees`
    // helper buildAnswerKey already used — that would be tautological
    // (it would "agree" even if angleDegrees's own asin/radian-to-degree
    // formula were wrong). Plugging the claimed angle back into the
    // FORWARD sin function and comparing to the original ratio is a
    // genuinely independent oracle, the same "does it satisfy the
    // original relationship" philosophy as `verifyEquationBySubstitution`.
    const reconstructedRatio = Math.sin((answerKey.expected * Math.PI) / 180);
    const actualRatio = params.opposite / params.hypotenuse;
    return verifyByRecomputation(actualRatio, reconstructedRatio, 0.002, "triangle-trig.inverse-sin.v1");
  },

  buildPromptDa(params) {
    return `En retvinklet trekant har en modstående katete på ${formatNumberDa(params.opposite)} cm og en hypotenuse på ${formatNumberDa(params.hypotenuse)} cm. Hvor stor er den spidse vinkel A? (afrund til 1 decimal)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(angleDegrees(params) * 10) / 10, decimalPlaces: 1, absoluteTolerance: 0.1 };
  },

  buildExplanationDa(params) {
    const ratio = params.opposite / params.hypotenuse;
    const ratioRounded = formatNumberDa(Math.round(ratio * 1000) / 1000);
    const rawAngle = angleDegrees(params);
    const angle = formatNumberDa(Math.round(rawAngle * 10) / 10);
    // By Niven's theorem, sin(θ) is rational for a rational angle θ (in
    // degrees) strictly between 0° and 90° only at θ=30° (sin=0,5) — the
    // one case this family's own integer-ratio generation can land on
    // exactly. "=" there, "≈" for every other (genuinely irrational) angle.
    const sign = Number.isInteger(Math.round(rawAngle * 1e6) / 1e6) ? "=" : "≈";
    return `sin(A) = ${formatNumberDa(params.opposite)}/${formatNumberDa(params.hypotenuse)} = ${ratioRounded}. A = sin⁻¹(${ratioRounded}) ${sign} ${angle}°.`;
  },

  buildHintsDa() {
    return ["Beregn først forholdet modstående/hypotenuse. Brug derefter invers sinus (sin⁻¹) — ikke 1/sin — til at finde vinklen, i gradtilstand."];
  },

  boundaryParams() {
    return [
      { opposite: 8, hypotenuse: 10 }, // manuscript: A≈53,1°
      { opposite: 6, hypotenuse: 12 }, // manuscript: A=30°
      { opposite: 3, hypotenuse: 5 }, // manuscript: A≈36,87°
    ];
  },
};
