import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.inverse-cos.v1 — HF-MAT-C-17-16 ("Beregning af vinkler
 * med invers cosinus"). A = cos⁻¹(adjacent/hypotenuse). Mirrors
 * `triangle-trig.inverse-sin.v1`'s own shape, restricted to cosinus.
 */

export type InverseCosParams = { adjacent: number; hypotenuse: number };

function angleDegrees(params: InverseCosParams): number {
  return (Math.acos(params.adjacent / params.hypotenuse) * 180) / Math.PI;
}

function buildCandidate(rng: Rng): InverseCosParams {
  const hypotenuse = randInt(rng, 5, 30);
  const adjacent = randInt(rng, 2, hypotenuse - 1);
  return { adjacent, hypotenuse };
}

function validateParams(params: InverseCosParams): string[] {
  const issues: string[] = [];
  if (!(params.adjacent > 0)) issues.push("adjacent must be positive");
  if (!(params.hypotenuse > params.adjacent)) issues.push("hypotenuse must be strictly greater than adjacent — cos(A)<1 for a spids vinkel");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigInverseCosFamily: ExerciseFamilyDefinition<InverseCosParams, DecimalField> = {
  familyId: "triangle-trig.inverse-cos.v1",
  generatorVersion: "triangle-trig-inverse-cos-v1",
  supportedLessonCodes: ["HF-MAT-C-17-16"],
  requiredConcepts: ["invers-cosinus-arccos"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InverseCosParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.inverse-cos.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Back-substitution via the FORWARD cosine function — see
    // triangle-trig.inverse-sin.v1's own comment for why this is a
    // genuinely independent oracle, not a second call to the same
    // `angleDegrees` helper buildAnswerKey already used.
    const reconstructedRatio = Math.cos((answerKey.expected * Math.PI) / 180);
    const actualRatio = params.adjacent / params.hypotenuse;
    return verifyByRecomputation(actualRatio, reconstructedRatio, 0.002, "triangle-trig.inverse-cos.v1");
  },

  buildPromptDa(params) {
    return `En retvinklet trekant har en hosliggende katete på ${formatNumberDa(params.adjacent)} cm (ved vinkel A) og en hypotenuse på ${formatNumberDa(params.hypotenuse)} cm. Hvor stor er vinkel A? (afrund til 1 decimal)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(angleDegrees(params) * 10) / 10, decimalPlaces: 1, absoluteTolerance: 0.1 };
  },

  buildExplanationDa(params) {
    const ratio = params.adjacent / params.hypotenuse;
    const ratioRounded = formatNumberDa(Math.round(ratio * 1000) / 1000);
    const rawAngle = angleDegrees(params);
    const angle = formatNumberDa(Math.round(rawAngle * 10) / 10);
    // By Niven's theorem, cos(θ) is rational for a rational angle θ (in
    // degrees) strictly between 0° and 90° only at θ=60° (cos=0,5) —
    // see triangle-trig.inverse-sin.v1's own comment for the sin analogue.
    const sign = Number.isInteger(Math.round(rawAngle * 1e6) / 1e6) ? "=" : "≈";
    return `cos(A) = ${formatNumberDa(params.adjacent)}/${formatNumberDa(params.hypotenuse)} = ${ratioRounded}. A = cos⁻¹(${ratioRounded}) ${sign} ${angle}°.`;
  },

  buildHintsDa() {
    return ["Beregn først forholdet hosliggende/hypotenuse. Brug derefter invers cosinus (cos⁻¹) — ikke 1/cos — til at finde vinklen, i gradtilstand."];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    if (typeof studentValue !== "number") return undefined;
    const otherAngle = 90 - angleDegrees(params);
    if (Math.abs(studentValue - otherAngle) < 0.2) {
      return `Det ligner, at du har brugt invers SINUS på det samme forhold i stedet for invers cosinus — det giver trekantens ANDEN spidse vinkel (${formatNumberDa(Math.round(otherAngle * 10) / 10)}°), ikke vinkel A.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { adjacent: 12, hypotenuse: 13 }, // manuscript: A≈22,6°
      { adjacent: 9, hypotenuse: 18 }, // manuscript: A=60°
    ];
  },
};
