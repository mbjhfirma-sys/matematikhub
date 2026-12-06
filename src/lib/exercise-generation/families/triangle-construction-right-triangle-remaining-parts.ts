import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-construction.right-triangle-remaining-parts.v1 —
 * HF-MAT-C-18-08 ("Måling af sider og vinkler"). The manuscript's own
 * worked example (right angle at A, AB=6, AC=8 → find BC, angle B,
 * angle C) combines two already-proven skills (Pythagoras for the
 * hypotenuse; inverse tangent for an acute angle) into one "measure
 * everything that's left" exercise, framed here around a right angle at
 * A specifically (not C) — same math as `right-triangle.compute-
 * hypotenuse.v1`/`triangle-trig.inverse-tan.v1`, but those two families'
 * own prompts are written for a fixed right-angle-at-C convention, so a
 * fresh, thin family (reusing the same small, direct Math.sqrt/Math.atan
 * calls those families already use — not a shared helper, matching the
 * established "each family calls raw Math.* directly" precedent in this
 * chapter) fits this lesson's own framing without distorting either
 * existing family's own supportedLessonCodes.
 */

export type RightTriangleRemainingPartsParams = { legAB: number; legAC: number; askFor: "hypotenuse" | "angleB" | "angleC" };

function hypotenuse(params: RightTriangleRemainingPartsParams): number {
  return Math.hypot(params.legAB, params.legAC);
}

function angleBDegrees(params: RightTriangleRemainingPartsParams): number {
  return (Math.atan(params.legAC / params.legAB) * 180) / Math.PI;
}

function angleCDegrees(params: RightTriangleRemainingPartsParams): number {
  return (Math.atan(params.legAB / params.legAC) * 180) / Math.PI;
}

function buildCandidate(rng: Rng): RightTriangleRemainingPartsParams {
  return {
    legAB: randInt(rng, 3, 20),
    legAC: randInt(rng, 3, 20),
    askFor: pick(rng, ["hypotenuse", "angleB", "angleC"] as const),
  };
}

function validateParams(params: RightTriangleRemainingPartsParams): string[] {
  const issues: string[] = [];
  if (!(params.legAB > 0)) issues.push("legAB must be positive");
  if (!(params.legAC > 0)) issues.push("legAC must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleConstructionRightTriangleRemainingPartsFamily: ExerciseFamilyDefinition<RightTriangleRemainingPartsParams, DecimalField> = {
  familyId: "triangle-construction.right-triangle-remaining-parts.v1",
  generatorVersion: "triangle-construction-right-triangle-remaining-parts-v1",
  supportedLessonCodes: ["HF-MAT-C-18-08"],
  requiredConcepts: ["maal-sider-og-vinkler-i-konstruktion", "ret-vinkel-ikke-altid-ved-c"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): RightTriangleRemainingPartsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-construction.right-triangle-remaining-parts.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.askFor === "hypotenuse") {
      // Independent recomputation via Math.sqrt(a²+b²) directly (not
      // Math.hypot, which buildAnswerKey itself uses) — a genuinely
      // different function path. Compared on the LENGTH itself, not its
      // square — squaring a value already rounded to 2 decimals
      // amplifies the rounding error (a bug caught by this very gate: a
      // flat 0.1 tolerance on the squared comparison failed on real,
      // correct answers once the hypotenuse grew past ~20), so this
      // uses the same flat 0.02 absolute tolerance every other family
      // in this session uses for a 2-decimal-rounded side length.
      const expected = Math.sqrt(params.legAB ** 2 + params.legAC ** 2);
      return verifyByRecomputation(answerKey.expected, expected, 0.02, "triangle-construction.right-triangle-remaining-parts.v1");
    }
    // Back-substitution: plug the claimed angle into the forward tangent
    // relationship and compare against the raw leg ratio — see
    // triangle-trig.inverse-tan.v1's own comment for why this is a
    // genuine second oracle, not a repeat of buildAnswerKey's own
    // Math.atan call. Same steep-angle sensitivity fix applied (see that
    // family's own comment on d(tan)/dθ = sec²θ).
    const claimedRad = (answerKey.expected * Math.PI) / 180;
    const reconstructedRatio = Math.tan(claimedRad);
    const actualRatio = params.askFor === "angleB" ? params.legAC / params.legAB : params.legAB / params.legAC;
    const sensitivity = 1 / Math.cos(claimedRad) ** 2;
    const tolerance = Math.max(0.002, 0.002 * sensitivity);
    return verifyByRecomputation(actualRatio, reconstructedRatio, tolerance, "triangle-construction.right-triangle-remaining-parts.v1");
  },

  buildPromptDa(params) {
    const intro = `En trekant ABC er konstrueret med den rette vinkel ved A, AB=${formatNumberDa(params.legAB)} og AC=${formatNumberDa(params.legAC)} (enheder i cm).`;
    if (params.askFor === "hypotenuse") return `${intro} Find længden af hypotenusen BC. (afrund til 2 decimaler)`;
    if (params.askFor === "angleB") return `${intro} Find vinkel B. (afrund til 1 decimal)`;
    return `${intro} Find vinkel C. (afrund til 1 decimal)`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.askFor === "hypotenuse") return { kind: "decimal", expected: Math.round(hypotenuse(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
    const raw = params.askFor === "angleB" ? angleBDegrees(params) : angleCDegrees(params);
    return { kind: "decimal", expected: Math.round(raw * 10) / 10, decimalPlaces: 1, absoluteTolerance: 0.1 };
  },

  buildExplanationDa(params) {
    if (params.askFor === "hypotenuse") {
      const raw = hypotenuse(params);
      const sign = Number.isInteger(Math.round(raw * 1e6) / 1e6) ? "=" : "≈";
      return `Den rette vinkel er ved A, så AB og AC er kateter, og BC er hypotenusen. BC = √(AB²+AC²) = √(${formatNumberDa(params.legAB)}²+${formatNumberDa(params.legAC)}²) ${sign} ${formatNumberDa(Math.round(raw * 100) / 100)} cm.`;
    }
    const raw = params.askFor === "angleB" ? angleBDegrees(params) : angleCDegrees(params);
    const sign = Number.isInteger(Math.round(raw * 1e6) / 1e6) ? "=" : "≈";
    if (params.askFor === "angleB") {
      return `Set fra B er AC den modstående katete og AB den hosliggende. Vinkel B = tan⁻¹(AC/AB) = tan⁻¹(${formatNumberDa(params.legAC)}/${formatNumberDa(params.legAB)}) ${sign} ${formatNumberDa(Math.round(raw * 10) / 10)}°.`;
    }
    return `Set fra C er AB den modstående katete og AC den hosliggende. Vinkel C = tan⁻¹(AB/AC) = tan⁻¹(${formatNumberDa(params.legAB)}/${formatNumberDa(params.legAC)}) ${sign} ${formatNumberDa(Math.round(raw * 10) / 10)}°.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "hypotenuse") return ["Brug Pythagoras' sætning: BC²=AB²+AC²."];
    return ["Brug invers tangens på forholdet mellem den modstående og den hosliggende katete, set fra den vinkel, du søger."];
  },

  boundaryParams() {
    return [
      { legAB: 6, legAC: 8, askFor: "hypotenuse" }, // manuscript: BC=10
      { legAB: 6, legAC: 8, askFor: "angleB" }, // manuscript: ≈53,13°
      { legAB: 6, legAC: 8, askFor: "angleC" }, // manuscript: ≈36,87°
    ];
  },
};
