import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.practical-application.v1 — HF-MAT-C-17-20
 * ("Trigonometri i praktiske situationer"). A DEDICATED family (same
 * "real-world framing earns its own family" precedent as
 * `similar-triangles.shadow-height.v1`/`right-triangle.practical-
 * application.v1`). Two templates straight from the manuscript's own
 * two worked examples: tower height via angle of elevation (with an
 * eye-height offset added back) and incline angle via rise/run.
 */

const ANGLE_OPTIONS_DEGREES = [15, 20, 25, 30, 35, 40, 45, 50, 55, 60] as const;

type HeightFromAngle = { template: "height-from-angle"; horizontalDistance: number; angleDegrees: number; eyeHeight: number };
type AngleFromIncline = { template: "angle-from-incline"; rise: number; run: number };
export type PracticalApplicationParams = HeightFromAngle | AngleFromIncline;

function expectedValue(params: PracticalApplicationParams): number {
  if (params.template === "height-from-angle") {
    return params.eyeHeight + params.horizontalDistance * Math.tan((params.angleDegrees * Math.PI) / 180);
  }
  return (Math.atan(params.rise / params.run) * 180) / Math.PI;
}

function buildCandidate(rng: Rng): PracticalApplicationParams {
  if (rng() < 0.5) {
    return {
      template: "height-from-angle",
      horizontalDistance: randInt(rng, 10, 60),
      angleDegrees: ANGLE_OPTIONS_DEGREES[randInt(rng, 0, ANGLE_OPTIONS_DEGREES.length - 1)],
      eyeHeight: randInt(rng, 12, 20) / 10,
    };
  }
  return { template: "angle-from-incline", rise: randInt(rng, 1, 15) / 10, run: randInt(rng, 3, 20) };
}

function validateParams(params: PracticalApplicationParams): string[] {
  const issues: string[] = [];
  if (params.template === "height-from-angle") {
    if (!(params.horizontalDistance > 0)) issues.push("horizontalDistance must be positive");
    if (!(params.angleDegrees > 0 && params.angleDegrees < 90)) issues.push("angleDegrees must be strictly between 0 and 90");
    if (!(params.eyeHeight > 0)) issues.push("eyeHeight must be positive");
  } else {
    if (!(params.rise > 0)) issues.push("rise must be positive");
    if (!(params.run > 0)) issues.push("run must be positive");
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigPracticalApplicationFamily: ExerciseFamilyDefinition<PracticalApplicationParams, DecimalField> = {
  familyId: "triangle-trig.practical-application.v1",
  generatorVersion: "triangle-trig-practical-application-v1",
  supportedLessonCodes: ["HF-MAT-C-17-20"],
  requiredConcepts: ["trig-praktisk-model"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PracticalApplicationParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.practical-application.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Back-substitution (invert the relationship and check the GIVEN
    // inputs are reproduced), not a second call to `expectedValue` —
    // the same "genuinely independent oracle" discipline applied to
    // every inverse-trig family in this chapter: a bug in
    // `expectedValue`'s own formula would otherwise "agree" with itself.
    if (params.template === "height-from-angle") {
      const impliedAngle = (Math.atan((answerKey.expected - params.eyeHeight) / params.horizontalDistance) * 180) / Math.PI;
      return verifyByRecomputation(params.angleDegrees, impliedAngle, 0.1, "triangle-trig.practical-application.v1");
    }
    const impliedRatio = Math.tan((answerKey.expected * Math.PI) / 180);
    return verifyByRecomputation(params.rise / params.run, impliedRatio, 0.002, "triangle-trig.practical-application.v1");
  },

  buildPromptDa(params) {
    if (params.template === "height-from-angle") {
      return `En person står ${formatNumberDa(params.horizontalDistance)} m fra foden af et tårn. Personen måler vinklen fra øjenhøjde op til tårnets top til ${params.angleDegrees}°. Øjenhøjden er ${formatNumberDa(params.eyeHeight)} m. Hvor høj er tårnet? (afrund til 2 decimaler)`;
    }
    return `En rampe stiger ${formatNumberDa(params.rise)} m over en vandret afstand på ${formatNumberDa(params.run)} m. Hvad er rampens hældningsvinkel? (afrund til 1 decimal)`;
  },

  buildAnswerKey(params): DecimalField {
    const decimalPlaces = params.template === "height-from-angle" ? 2 : 1;
    return { kind: "decimal", expected: Math.round(expectedValue(params) * 10 ** decimalPlaces) / 10 ** decimalPlaces, decimalPlaces, absoluteTolerance: params.template === "height-from-angle" ? 0.02 : 0.1 };
  },

  buildExplanationDa(params) {
    if (params.template === "height-from-angle") {
      const hFromEye = params.horizontalDistance * Math.tan((params.angleDegrees * Math.PI) / 180);
      const total = params.eyeHeight + hFromEye;
      const hSign = Number.isInteger(Math.round(hFromEye * 1e6) / 1e6) ? "=" : "≈";
      const totalSign = Number.isInteger(Math.round(total * 1e6) / 1e6) ? "=" : "≈";
      return `h (fra øjenhøjde) = ${formatNumberDa(params.horizontalDistance)}·tan(${params.angleDegrees}°) ${hSign} ${formatNumberDa(Math.round(hFromEye * 100) / 100)} m. Total højde = h + øjenhøjde = ${formatNumberDa(Math.round(hFromEye * 100) / 100)} + ${formatNumberDa(params.eyeHeight)} ${totalSign} ${formatNumberDa(Math.round(total * 100) / 100)} m.`;
    }
    const ratio = params.rise / params.run;
    const angle = expectedValue(params);
    const angleSign = Number.isInteger(Math.round(angle * 1e6) / 1e6) ? "=" : "≈";
    return `tan(v) = ${formatNumberDa(params.rise)}/${formatNumberDa(params.run)} = ${formatNumberDa(Math.round(ratio * 1000) / 1000)}. v = tan⁻¹(${formatNumberDa(Math.round(ratio * 1000) / 1000)}) ${angleSign} ${formatNumberDa(Math.round(angle * 10) / 10)}°.`;
  },

  buildHintsDa(params) {
    if (params.template === "height-from-angle") return ["Find først stykket fra øjenhøjde op til toppen med tangens, og læg derefter øjenhøjden til."];
    return ["Hældningsvinklen findes med invers tangens af stigning divideret med vandret afstand."];
  },

  boundaryParams() {
    return [
      { template: "height-from-angle", horizontalDistance: 25, angleDegrees: 40, eyeHeight: 1.6 }, // manuscript: ≈22,58 m
      { template: "angle-from-incline", rise: 0.9, run: 6 }, // manuscript: ≈8,53°
    ];
  },
};
