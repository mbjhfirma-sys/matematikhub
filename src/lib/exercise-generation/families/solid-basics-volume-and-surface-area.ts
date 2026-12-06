import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * solid-basics.volume-and-surface-area.v1 — HF-MAT-C-14-15 ("Rumfang og
 * overfladeareal"). The manuscript itself frames this as "anvende
 * FORELAGTE formler" (apply PROVIDED formulas, from the formelsamling),
 * so every template is a direct plug-in, never a derivation. Six
 * templates cover volume and curved/full surface for the three solids
 * the manuscript names (cylinder, cone, sphere); the cone's curved-
 * surface template takes the slant height `s` as a directly-given
 * parameter (the manuscript itself notes "s kan også opgives direkte"),
 * not derived via Pythagoras — this "understøttende stof, ikke et
 * særskilt kernestofkrav" lesson does not require that as a prerequisite
 * step. `\pi`/`^{...}`-braces LaTeX syntax reused from `circle-basics.
 * area-and-circumference.v1`, already confirmed against the parser.
 */

type CylinderVolume = { template: "cylinder-volume"; r: number; h: number };
type CylinderSurface = { template: "cylinder-curved-surface"; r: number; h: number };
type ConeVolume = { template: "cone-volume"; r: number; h: number };
type ConeSurface = { template: "cone-curved-surface"; r: number; s: number };
type SphereVolume = { template: "sphere-volume"; r: number };
type SphereSurface = { template: "sphere-surface"; r: number };
export type SolidParams = CylinderVolume | CylinderSurface | ConeVolume | ConeSurface | SphereVolume | SphereSurface;

const TEMPLATES: SolidParams["template"][] = ["cylinder-volume", "cylinder-curved-surface", "cone-volume", "cone-curved-surface", "sphere-volume", "sphere-surface"];

function buildCandidate(rng: Rng): SolidParams {
  const template = TEMPLATES[randInt(rng, 0, TEMPLATES.length - 1)];
  const r = randInt(rng, 2, 8);
  if (template === "cylinder-volume" || template === "cylinder-curved-surface" || template === "cone-volume") {
    return { template, r, h: randInt(rng, 2, 10) };
  }
  if (template === "cone-curved-surface") {
    return { template, r, s: r + randInt(rng, 1, 10) };
  }
  return { template, r };
}

function validateParams(params: SolidParams): string[] {
  const issues: string[] = [];
  if (!(params.r > 0)) issues.push("r must be positive");
  if ("h" in params && !(params.h > 0)) issues.push("h must be positive");
  if (params.template === "cone-curved-surface" && !(params.s > params.r)) issues.push("s (slant height) must be greater than r for a non-degenerate cone");
  return issues;
}

function computeExpected(params: SolidParams): number {
  switch (params.template) {
    case "cylinder-volume":
      return Math.PI * params.r * params.r * params.h;
    case "cylinder-curved-surface":
      return 2 * Math.PI * params.r * params.h;
    case "cone-volume":
      return (1 / 3) * Math.PI * params.r * params.r * params.h;
    case "cone-curved-surface":
      return Math.PI * params.r * params.s;
    case "sphere-volume":
      return (4 / 3) * Math.PI * params.r ** 3;
    case "sphere-surface":
      return 4 * Math.PI * params.r * params.r;
  }
}

function buildExpression(params: SolidParams): string {
  switch (params.template) {
    case "cylinder-volume":
      return `\\pi*${params.r}^{2}*${params.h}`;
    case "cylinder-curved-surface":
      return `2*\\pi*${params.r}*${params.h}`;
    case "cone-volume":
      return `(1/3)*\\pi*${params.r}^{2}*${params.h}`;
    case "cone-curved-surface":
      return `\\pi*${params.r}*${params.s}`;
    case "sphere-volume":
      return `(4/3)*\\pi*${params.r}^{3}`;
    case "sphere-surface":
      return `4*\\pi*${params.r}^{2}`;
  }
}

const SOLID_NAME_DA: Record<SolidParams["template"], string> = {
  "cylinder-volume": "en cylinder",
  "cylinder-curved-surface": "en cylinder",
  "cone-volume": "en ret cirkulær kegle",
  "cone-curved-surface": "en ret cirkulær kegle",
  "sphere-volume": "en kugle",
  "sphere-surface": "en kugle",
};

const ASK_NAME_DA: Record<SolidParams["template"], string> = {
  "cylinder-volume": "rumfanget",
  "cylinder-curved-surface": "den krumme overflade",
  "cone-volume": "rumfanget",
  "cone-curved-surface": "den krumme overflade",
  "sphere-volume": "rumfanget",
  "sphere-surface": "overfladen",
};

const FORMULA_DA: Record<SolidParams["template"], string> = {
  "cylinder-volume": "V = π·r²·h",
  "cylinder-curved-surface": "krum overflade = 2·π·r·h",
  "cone-volume": "V = ⅓·π·r²·h",
  "cone-curved-surface": "krum overflade = π·r·s",
  "sphere-volume": "V = (4/3)·π·r³",
  "sphere-surface": "overflade = 4·π·r²",
};

const MAX_GENERATION_ATTEMPTS = 20;

export const solidBasicsVolumeAndSurfaceAreaFamily: ExerciseFamilyDefinition<SolidParams, DecimalField> = {
  familyId: "solid-basics.volume-and-surface-area.v1",
  generatorVersion: "solid-basics-volume-and-surface-area-v1",
  supportedLessonCodes: ["HF-MAT-C-14-15"],
  requiredConcepts: ["cylinder-kegle-kugle-formler"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SolidParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("solid-basics.volume-and-surface-area.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(buildExpression(params), answerKey.expected, 0.5);
  },

  buildPromptDa(params) {
    const solid = SOLID_NAME_DA[params.template];
    const ask = ASK_NAME_DA[params.template];
    const isVolume = params.template.endsWith("volume");
    const unit = isVolume ? "cm³" : "cm²";
    const givens =
      params.template === "cone-curved-surface"
        ? `radius r=${formatNumberDa(params.r)} cm og sidelinje s=${formatNumberDa(params.s)} cm`
        : "h" in params
          ? `radius r=${formatNumberDa(params.r)} cm og højde h=${formatNumberDa(params.h)} cm`
          : `radius r=${formatNumberDa(params.r)} cm`;
    return `${solid[0].toUpperCase()}${solid.slice(1)} har ${givens}. Beregn ${ask} (afrund til 1 decimal, i ${unit}).`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(computeExpected(params) * 10) / 10, decimalPlaces: 1, absoluteTolerance: 0.5 };
  },

  buildExplanationDa(params) {
    const expected = computeExpected(params);
    return `Brug den forelagte formel ${FORMULA_DA[params.template]}. Indsæt de opgivne mål: resultatet er ≈ ${formatNumberDa(Math.round(expected * 10) / 10)}.`;
  },

  buildHintsDa(params) {
    return [`Slå formlen op i formelsamlingen: ${FORMULA_DA[params.template]}.`, "Indsæt de opgivne mål direkte i formlen."];
  },

  boundaryParams() {
    return [
      { template: "cylinder-volume", r: 3, h: 4 },
      { template: "cylinder-curved-surface", r: 3, h: 4 },
      { template: "cone-volume", r: 3, h: 4 },
      { template: "cone-curved-surface", r: 3, s: 5 },
      { template: "sphere-volume", r: 2 },
      { template: "sphere-surface", r: 2 },
    ];
  },
};
