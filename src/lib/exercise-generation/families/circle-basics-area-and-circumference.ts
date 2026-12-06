import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * circle-basics.area-and-circumference.v1 — HF-MAT-C-14-13 ("Cirklens
 * areal og omkreds"). Deliberately generates some instances with the
 * DIAMETER given instead of the radius — the manuscript explicitly names
 * "en typisk fejl" (using the diameter as if it were the radius) as the
 * exact mistake to guard against, so the family exercises it directly
 * rather than only ever giving r. Compute-engine LaTeX syntax (`\pi`,
 * `^{2}` braces) confirmed against the parser in `.tmp/check-geometry-
 * syntax.ts` before writing this family — same `^{...}`-braces lesson
 * from chapters 11/12, now also applying to `\pi`-based formulas.
 */

export type CircleParams = { template: "area" | "circumference"; givenAs: "radius" | "diameter"; value: number };

function radiusOf(params: CircleParams): number {
  return params.givenAs === "radius" ? params.value : params.value / 2;
}

function buildCandidate(rng: Rng): CircleParams {
  const r = randInt(rng, 2, 15);
  const givenAs: CircleParams["givenAs"] = pick(rng, ["radius", "diameter"]);
  const value = givenAs === "radius" ? r : r * 2;
  const template: CircleParams["template"] = pick(rng, ["area", "circumference"]);
  return { template, givenAs, value };
}

function validateParams(params: CircleParams): string[] {
  const issues: string[] = [];
  if (!(params.value > 0)) issues.push("value must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const circleBasicsAreaAndCircumferenceFamily: ExerciseFamilyDefinition<CircleParams, DecimalField> = {
  familyId: "circle-basics.area-and-circumference.v1",
  generatorVersion: "circle-basics-area-and-circumference-v1",
  supportedLessonCodes: ["HF-MAT-C-14-13"],
  requiredConcepts: ["cirklens-areal", "cirklens-omkreds", "radius-vs-diameter"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): CircleParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("circle-basics.area-and-circumference.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const r = radiusOf(params);
    const expression = params.template === "area" ? `\\pi*${r}^{2}` : `2*\\pi*${r}`;
    return verifyNumericExpressionValue(expression, answerKey.expected, 0.015);
  },

  buildPromptDa(params) {
    const givenText = params.givenAs === "radius" ? `radius r=${formatNumberDa(params.value)} cm` : `diameter=${formatNumberDa(params.value)} cm`;
    const askText = params.template === "area" ? "cirklens areal" : "cirklens omkreds";
    return `En cirkel har ${givenText}. Hvad er ${askText}? (afrund til 2 decimaler, brug π≈3,14159)`;
  },

  buildAnswerKey(params): DecimalField {
    const r = radiusOf(params);
    const expected = params.template === "area" ? Math.PI * r * r : 2 * Math.PI * r;
    return { kind: "decimal", expected: Math.round(expected * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    const r = radiusOf(params);
    const diameterNote = params.givenAs === "diameter" ? ` Diameteren er ${formatNumberDa(params.value)} cm, så radius er halvdelen: r=${formatNumberDa(r)} cm.` : "";
    if (params.template === "area") {
      const a = Math.PI * r * r;
      return `${diameterNote} A = π·r² = π·${formatNumberDa(r)}² ≈ ${formatNumberDa(Math.round(a * 100) / 100)} cm².`.trim();
    }
    const o = 2 * Math.PI * r;
    return `${diameterNote} O = 2·π·r = 2·π·${formatNumberDa(r)} ≈ ${formatNumberDa(Math.round(o * 100) / 100)} cm.`.trim();
  },

  buildHintsDa(params) {
    const hints: string[] = [];
    if (params.givenAs === "diameter") hints.push("Husk at halvere diameteren til radius først.");
    hints.push(params.template === "area" ? "Brug formlen A = π·r²." : "Brug formlen O = 2·π·r.");
    return hints;
  },

  boundaryParams() {
    return [
      { template: "area", givenAs: "radius", value: 3 },
      { template: "circumference", givenAs: "radius", value: 3 },
      { template: "area", givenAs: "diameter", value: 10 },
      { template: "circumference", givenAs: "diameter", value: 10 },
    ];
  },
};
