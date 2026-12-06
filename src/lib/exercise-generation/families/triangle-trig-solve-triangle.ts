import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { solveTriangleTask, ROLE_NAME_DA, type TriangleTaskGivens, type TriangleSideRole } from "@/lib/validation/triangle-task";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.solve-triangle.v1 — HF-MAT-C-17-19 ("Løsning af en
 * retvinklet trekant"). Reuses `solveTriangleTask` directly: given ANY
 * one known side plus the angle, it already derives all three sides —
 * this family just lets the ASKED-FOR quantity be any of the other two
 * sides OR the remaining acute angle (90°−A), matching the manuscript's
 * own "combine Pythagoras/trig/vinkelsum, in whichever order the givens
 * allow" framing. `askFor` is always a DIFFERENT role from
 * `knownSideRole`.
 */

const SIDE_ROLES: TriangleSideRole[] = ["hypotenuse", "opposite", "adjacent"];
const ANGLE_OPTIONS_DEGREES = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const;

export type SolveTriangleParams = { givenAngleDegrees: number; knownSideRole: TriangleSideRole; knownSideValue: number; askFor: TriangleSideRole | "other-angle" };

function toGivens(params: SolveTriangleParams, unknownSideRole: TriangleSideRole): TriangleTaskGivens {
  return {
    rightAngleVertex: "C",
    givenAngleVertex: "A",
    givenAngleDegrees: params.givenAngleDegrees,
    knownSideRole: params.knownSideRole,
    knownSideValue: params.knownSideValue,
    unknownSideRole,
  };
}

function expectedValue(params: SolveTriangleParams): number {
  if (params.askFor === "other-angle") return 90 - params.givenAngleDegrees;
  const sides = solveTriangleTask(toGivens(params, params.askFor));
  if (!sides) throw new Error("expectedValue called with unsolvable params — validateParams should have caught this first");
  return sides[params.askFor];
}

function buildCandidate(rng: Rng): SolveTriangleParams {
  const givenAngleDegrees = pick(rng, ANGLE_OPTIONS_DEGREES);
  const knownSideRole = pick(rng, SIDE_ROLES);
  const otherRoles = SIDE_ROLES.filter((r) => r !== knownSideRole);
  const askFor = pick(rng, [...otherRoles, "other-angle"] as const);
  const knownSideValue = randInt(rng, 4, 25);
  return { givenAngleDegrees, knownSideRole, knownSideValue, askFor };
}

function validateParams(params: SolveTriangleParams): string[] {
  const issues: string[] = [];
  if (!(params.givenAngleDegrees > 0 && params.givenAngleDegrees < 90)) issues.push("givenAngleDegrees must be strictly between 0 and 90");
  if (!(params.knownSideValue > 0)) issues.push("knownSideValue must be positive");
  if (params.askFor === params.knownSideRole) issues.push("askFor must differ from knownSideRole");
  if (params.askFor !== "other-angle" && !solveTriangleTask(toGivens(params, params.askFor))) {
    issues.push("the given angle and side do not determine a valid triangle");
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigSolveTriangleFamily: ExerciseFamilyDefinition<SolveTriangleParams, DecimalField> = {
  familyId: "triangle-trig.solve-triangle.v1",
  generatorVersion: "triangle-trig-solve-triangle-v1",
  supportedLessonCodes: ["HF-MAT-C-17-19"],
  requiredConcepts: ["loes-retvinklet-trekant"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SolveTriangleParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.solve-triangle.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.askFor === "other-angle") {
      // Back-substitution into the vinkelsum constraint itself (all
      // three angles sum to 180°), not a second subtraction matching
      // buildAnswerKey's own — a genuinely different check, even for
      // arithmetic this simple.
      return verifyByRecomputation(180, params.givenAngleDegrees + 90 + answerKey.expected, 1e-9, "triangle-trig.solve-triangle.v1");
    }
    // Independent recomputation via direct trig (not Pythagoras, even
    // when Pythagoras would also work) — a genuinely different code
    // path from solveTriangleTask's own internal formulas.
    const theta = (params.givenAngleDegrees * Math.PI) / 180;
    const knownIsHyp = params.knownSideRole === "hypotenuse";
    const hyp = knownIsHyp ? params.knownSideValue : params.knownSideRole === "opposite" ? params.knownSideValue / Math.sin(theta) : params.knownSideValue / Math.cos(theta);
    const expectedBySide: Record<TriangleSideRole, number> = { hypotenuse: hyp, opposite: hyp * Math.sin(theta), adjacent: hyp * Math.cos(theta) };
    // Tolerance must absorb buildAnswerKey's own rounding (to 2
    // decimals for a side), not a tiny relative-error margin — the same
    // fix applied to compute-side-sin/cos/tan.v1 after their own
    // math-verification runs caught this exact mistake.
    return verifyByRecomputation(answerKey.expected, expectedBySide[params.askFor], 0.01, "triangle-trig.solve-triangle.v1");
  },

  buildPromptDa(params) {
    const askText = params.askFor === "other-angle" ? "vinkel B" : ROLE_NAME_DA[params.askFor];
    return `En retvinklet trekant ABC har ret vinkel ved C, vinkel A=${params.givenAngleDegrees}°, og ${ROLE_NAME_DA[params.knownSideRole]} er ${formatNumberDa(params.knownSideValue)} cm. Find ${askText}. (afrund til 2 decimaler, grader til 1 decimal)`;
  },

  buildAnswerKey(params): DecimalField {
    const expected = expectedValue(params);
    const decimalPlaces = params.askFor === "other-angle" ? 1 : 2;
    return { kind: "decimal", expected: Math.round(expected * 10 ** decimalPlaces) / 10 ** decimalPlaces, decimalPlaces, absoluteTolerance: params.askFor === "other-angle" ? 0.1 : 0.02 };
  },

  buildExplanationDa(params) {
    const expected = expectedValue(params);
    if (params.askFor === "other-angle") {
      return `De to spidse vinkler giver 90° tilsammen: B = 90°−${params.givenAngleDegrees}° = ${formatNumberDa(expected)}°.`;
    }
    const sign = Number.isInteger(Math.round(expected * 1e6) / 1e6) ? "=" : "≈";
    return `Ud fra vinkel A=${params.givenAngleDegrees}° og ${ROLE_NAME_DA[params.knownSideRole]}=${formatNumberDa(params.knownSideValue)} cm kan ${ROLE_NAME_DA[params.askFor]} findes med den relevante trigonometriske funktion (eller Pythagoras, hvis begge kateter er i spil): ${ROLE_NAME_DA[params.askFor]} ${sign} ${formatNumberDa(Math.round(expected * 100) / 100)} cm.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "other-angle") return ["De tre vinkler i en trekant giver 180° tilsammen, og én af dem er allerede 90°."];
    return ["Vælg en metode (sinus, cosinus, tangens eller Pythagoras), der forbinder den kendte side med den side, du søger."];
  },

  boundaryParams() {
    return [
      { givenAngleDegrees: 30, knownSideRole: "hypotenuse", knownSideValue: 12, askFor: "other-angle" }, // manuscript: B=60°
      { givenAngleDegrees: 30, knownSideRole: "hypotenuse", knownSideValue: 12, askFor: "opposite" }, // manuscript: a=6
      { givenAngleDegrees: 30, knownSideRole: "hypotenuse", knownSideValue: 12, askFor: "adjacent" }, // manuscript: b≈10,39
    ];
  },
};
