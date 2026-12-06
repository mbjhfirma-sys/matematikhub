import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { ROLE_NAME_DA, RELATIONSHIP_NAME_DA, type TriangleSideRole } from "@/lib/validation/triangle-task";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-trig.table-value.v1 — HF-MAT-C-17-18 ("Aflæsning af
 * trigonometriske tabelværdier"). Distinct from HF-MAT-C-17-11/12/13/14
 * (which cover ANY angle via a calculator): restricted to the small set
 * of "textbook table" angles (30°/45°/60°) with the ratio presented as
 * a LOOKED-UP value, not a calculator result — the manuscript's own
 * point ("Vi skal bruge tabellen til at regne uden et digitalt
 * værktøj"). Combines "choose the function" (HF-MAT-C-17-11) and "apply
 * it" (HF-MAT-C-17-12/13/14) into one family, matching this lesson's
 * own single combined skill.
 */

type TrigFunction = "sin" | "cos" | "tan";
const TABLE_ANGLES = [30, 45, 60] as const;
const FUNCTIONS: TrigFunction[] = ["sin", "cos", "tan"];

const ROLE_FOR_FUNCTION: Record<TrigFunction, { numerator: TriangleSideRole; denominator: TriangleSideRole }> = {
  sin: { numerator: "opposite", denominator: "hypotenuse" },
  cos: { numerator: "adjacent", denominator: "hypotenuse" },
  tan: { numerator: "opposite", denominator: "adjacent" },
};

// Exact values (never hand-typed decimals) for the three table angles —
// computed once here and reused for both the internal arithmetic and
// the displayed "table" value, so the two can never drift apart.
const TABLE_VALUE: Record<(typeof TABLE_ANGLES)[number], Record<TrigFunction, number>> = {
  30: { sin: 0.5, cos: Math.sqrt(3) / 2, tan: 1 / Math.sqrt(3) },
  45: { sin: Math.sqrt(2) / 2, cos: Math.sqrt(2) / 2, tan: 1 },
  60: { sin: Math.sqrt(3) / 2, cos: 0.5, tan: Math.sqrt(3) },
};

export type TableValueParams = { angleDegrees: (typeof TABLE_ANGLES)[number]; fn: TrigFunction; template: "find-numerator" | "find-denominator"; knownValue: number };

function expectedValue(params: TableValueParams): number {
  const tableValue = TABLE_VALUE[params.angleDegrees][params.fn];
  return params.template === "find-numerator" ? params.knownValue * tableValue : params.knownValue / tableValue;
}

function buildCandidate(rng: Rng): TableValueParams {
  return {
    angleDegrees: pick(rng, TABLE_ANGLES),
    fn: pick(rng, FUNCTIONS),
    template: pick(rng, ["find-numerator", "find-denominator"] as const),
    knownValue: randInt(rng, 3, 25),
  };
}

function validateParams(params: TableValueParams): string[] {
  const issues: string[] = [];
  if (!TABLE_ANGLES.includes(params.angleDegrees)) issues.push("angleDegrees must be one of the table angles (30, 45, 60)");
  if (!(params.knownValue > 0)) issues.push("knownValue must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigTableValueFamily: ExerciseFamilyDefinition<TableValueParams, DecimalField> = {
  familyId: "triangle-trig.table-value.v1",
  generatorVersion: "triangle-trig-table-value-v1",
  supportedLessonCodes: ["HF-MAT-C-17-18"],
  requiredConcepts: ["trig-tabelvaerdi-uden-lommeregner"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): TableValueParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.table-value.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Recomputes the trig ratio LIVE via Math.sin/cos/tan on the actual
    // angle, instead of calling `expectedValue` again (which would just
    // reuse this family's own hardcoded TABLE_VALUE constant — a typo
    // there would "agree" with itself). This independently confirms the
    // hardcoded table entry is itself correct, not just that the
    // multiply/divide step matches it.
    const theta = (params.angleDegrees * Math.PI) / 180;
    const liveValue = { sin: Math.sin(theta), cos: Math.cos(theta), tan: Math.tan(theta) }[params.fn];
    const expected = params.template === "find-numerator" ? params.knownValue * liveValue : params.knownValue / liveValue;
    return verifyByRecomputation(answerKey.expected, expected, 0.02, "triangle-trig.table-value.v1");
  },

  buildPromptDa(params) {
    const roles = ROLE_FOR_FUNCTION[params.fn];
    const relDa = RELATIONSHIP_NAME_DA[params.fn];
    const knownRole = params.template === "find-numerator" ? roles.denominator : roles.numerator;
    const unknownRole = params.template === "find-numerator" ? roles.numerator : roles.denominator;
    const tableValueRaw = TABLE_VALUE[params.angleDegrees][params.fn];
    const tableValue = formatNumberDa(Math.round(tableValueRaw * 1000) / 1000);
    // "=" for the three genuinely exact table entries (sin 30°, cos 60°,
    // tan 45°, all =0,5 or 1 by construction, not computed via sqrt),
    // "≈" for the other six (genuinely irrational, e.g. cos 30°=√3/2).
    const tableSign = tableValueRaw === 0.5 || tableValueRaw === 1 ? "=" : "≈";
    return `En retvinklet trekant har en spids vinkel på ${params.angleDegrees}°. Ifølge tabellen er ${relDa}(${params.angleDegrees}°) ${tableSign} ${tableValue}. ${ROLE_NAME_DA[knownRole][0].toUpperCase()}${ROLE_NAME_DA[knownRole].slice(1)} er ${formatNumberDa(params.knownValue)} cm. Find ${ROLE_NAME_DA[unknownRole]}. (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(expectedValue(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const relDa = RELATIONSHIP_NAME_DA[params.fn];
    const tableValueRaw = TABLE_VALUE[params.angleDegrees][params.fn];
    const tableValue = formatNumberDa(Math.round(tableValueRaw * 1000) / 1000);
    const tableSign = tableValueRaw === 0.5 || tableValueRaw === 1 ? "=" : "≈";
    const raw = expectedValue(params);
    const expected = formatNumberDa(Math.round(raw * 100) / 100);
    const finalSign = Number.isInteger(Math.round(raw * 1e6) / 1e6) ? "=" : "≈";
    if (params.template === "find-numerator") {
      return `${relDa}(${params.angleDegrees}°) ${tableSign} ${tableValue} (fra tabellen). Den søgte side er tælleren i forholdet, så du GANGER: ${formatNumberDa(params.knownValue)}·${tableValue} ${finalSign} ${expected} cm.`;
    }
    return `${relDa}(${params.angleDegrees}°) ${tableSign} ${tableValue} (fra tabellen). Den søgte side er nævneren i forholdet, så du DIVIDERER: ${formatNumberDa(params.knownValue)}/${tableValue} ${finalSign} ${expected} cm.`;
  },

  buildHintsDa(params) {
    const roles = ROLE_FOR_FUNCTION[params.fn];
    return [`${ROLE_NAME_DA[roles.numerator][0].toUpperCase()}${ROLE_NAME_DA[roles.numerator].slice(1)} og ${ROLE_NAME_DA[roles.denominator]} er de to sider, ${RELATIONSHIP_NAME_DA[params.fn]} forbinder her.`];
  },

  boundaryParams() {
    return [
      { angleDegrees: 30, fn: "sin", template: "find-numerator", knownValue: 16 }, // manuscript: a=8
      { angleDegrees: 45, fn: "tan", template: "find-numerator", knownValue: 7 }, // manuscript: b=7
      { angleDegrees: 60, fn: "cos", template: "find-numerator", knownValue: 20 }, // cos(60°)=0,5 exactly — a clean third table-value case
    ];
  },
};
