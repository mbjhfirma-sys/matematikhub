import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.inverse-tan.v1 — HF-MAT-C-17-17 ("Beregning af vinkler
 * med invers tangens"). v = tan⁻¹(opposite/adjacent) — no hypotenuse
 * involved, and the ratio (unlike sin/cos) is NOT bounded by 1: the
 * manuscript's own "stigning i procent er ikke vinklen" point is kept
 * out of `validateParams` (any positive ratio is a valid spids vinkel
 * here) and covered instead by the worked example/reasoning check.
 */

export type InverseTanParams = { opposite: number; adjacent: number };

function angleDegrees(params: InverseTanParams): number {
  return (Math.atan(params.opposite / params.adjacent) * 180) / Math.PI;
}

function buildCandidate(rng: Rng): InverseTanParams {
  return { opposite: randInt(rng, 2, 30), adjacent: randInt(rng, 2, 30) };
}

function validateParams(params: InverseTanParams): string[] {
  const issues: string[] = [];
  if (!(params.opposite > 0)) issues.push("opposite must be positive");
  if (!(params.adjacent > 0)) issues.push("adjacent must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigInverseTanFamily: ExerciseFamilyDefinition<InverseTanParams, DecimalField> = {
  familyId: "triangle-trig.inverse-tan.v1",
  generatorVersion: "triangle-trig-inverse-tan-v1",
  supportedLessonCodes: ["HF-MAT-C-17-17"],
  requiredConcepts: ["invers-tangens-arctan"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InverseTanParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.inverse-tan.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Back-substitution via the FORWARD tangent function — see
    // triangle-trig.inverse-sin.v1's own comment for why this is a
    // genuinely independent oracle, not a second call to the same
    // `angleDegrees` helper buildAnswerKey already used. Unlike sin/cos
    // (bounded in [-1,1], so a fixed ratio-tolerance works everywhere),
    // tan's sensitivity to the angle (d(tan)/dθ = sec²θ) grows sharply
    // as the angle approaches 90° — this family's own generation range
    // (ratio up to 15, angle up to ~86°) genuinely reaches that steep
    // region, so the tolerance scales with sec²(angle) instead of being
    // a single fixed number (confirmed necessary: a flat 0.002 failed
    // math-verification's own boundary/random samples at steep angles).
    const claimedRad = (answerKey.expected * Math.PI) / 180;
    const reconstructedRatio = Math.tan(claimedRad);
    const actualRatio = params.opposite / params.adjacent;
    const sensitivity = 1 / Math.cos(claimedRad) ** 2;
    const tolerance = Math.max(0.002, 0.002 * sensitivity);
    return verifyByRecomputation(actualRatio, reconstructedRatio, tolerance, "triangle-trig.inverse-tan.v1");
  },

  buildPromptDa(params) {
    return `En retvinklet trekant har en modstående katete på ${formatNumberDa(params.opposite)} m og en hosliggende katete på ${formatNumberDa(params.adjacent)} m. Hvor stor er den spidse vinkel v? (afrund til 1 decimal)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(angleDegrees(params) * 10) / 10, decimalPlaces: 1, absoluteTolerance: 0.1 };
  },

  buildExplanationDa(params) {
    const ratio = params.opposite / params.adjacent;
    const ratioRounded = formatNumberDa(Math.round(ratio * 1000) / 1000);
    const rawAngle = angleDegrees(params);
    const angle = formatNumberDa(Math.round(rawAngle * 10) / 10);
    // tan(θ) is rational for a rational angle θ (in degrees) strictly
    // between 0° and 90° only at θ=45° (tan=1) — see triangle-trig.
    // inverse-sin.v1's own comment for the sin analogue (Niven's theorem).
    const sign = Number.isInteger(Math.round(rawAngle * 1e6) / 1e6) ? "=" : "≈";
    return `tan(v) = ${formatNumberDa(params.opposite)}/${formatNumberDa(params.adjacent)} = ${ratioRounded}. v = tan⁻¹(${ratioRounded}) ${sign} ${angle}°.`;
  },

  buildHintsDa() {
    return ["Beregn først forholdet modstående/hosliggende. Brug derefter invers tangens (tan⁻¹) — ikke 1/tan — til at finde vinklen, i gradtilstand."];
  },

  boundaryParams() {
    return [
      { opposite: 5, adjacent: 20 }, // manuscript: v≈14,0°
      { opposite: 8, adjacent: 8 }, // manuscript: v=45°
      { opposite: 16, adjacent: 8 }, // manuscript: v≈63,4° (tan>1)
    ];
  },
};
