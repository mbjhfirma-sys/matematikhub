import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * percentage-basics.convert.v1 — HF-MAT-C-07-01 ("Hvad betyder procent?").
 *
 * The percent value is generated as an exact integer count of "hundredths"
 * (`percentWhole`, so the real percentage is `percentWhole %`), and all
 * conversion arithmetic stays in that integer domain — dividing an integer
 * by 100 always terminates at exactly 2 decimals, so there is never a
 * floating-point rounding question here (unlike, e.g., dividing by 3).
 * About 30% of instances draw a percentage above 100%, since the
 * manuscript's own point ("procent kan være over 100 %") is only taught by
 * actually showing one.
 */

export type PercentageConvertParams = {
  direction: "to_decimal" | "to_percent";
  percentWhole: number;
};

function buildCandidate(rng: Rng): PercentageConvertParams {
  const direction = rng() < 0.5 ? "to_decimal" : "to_percent";
  const aboveHundred = rng() < 0.3;
  const percentWhole = aboveHundred ? randInt(rng, 105, 195) : randInt(rng, 1, 95);
  return { direction, percentWhole };
}

function validateParams(params: PercentageConvertParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.percentWhole) || params.percentWhole <= 0) issues.push("percentWhole must be a positive integer");
  if (params.direction !== "to_decimal" && params.direction !== "to_percent") issues.push("direction must be to_decimal or to_percent");
  return issues;
}

/** Exact decimal-string for `percentWhole %`, built from integer division
 * and remainder — never a float division. */
export function formatPercentAsDecimalString(percentWhole: number): string {
  const whole = Math.floor(percentWhole / 100);
  const frac = percentWhole % 100;
  if (frac === 0) return `${whole}`;
  return `${whole},${String(frac).padStart(2, "0")}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const percentageBasicsConvertFamily: ExerciseFamilyDefinition<PercentageConvertParams, DecimalField> = {
  familyId: "percentage-basics.convert.v1",
  generatorVersion: "percentage-basics-convert-v1",
  supportedLessonCodes: ["HF-MAT-C-07-01"],
  requiredConcepts: ["procent-som-hundrededele", "omregning-procent-decimaltal"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageConvertParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-basics.convert.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // "to_percent"'s answer is a direct echo of `percentWhole` (no
  // computation to verify); "to_decimal" genuinely divides by 100.
  referenceCheck(params, answerKey) {
    if (params.direction === "to_percent") return { ok: true };
    return verifyNumericExpressionValue(`${params.percentWhole}/100`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    if (params.direction === "to_decimal") {
      return `Skriv ${params.percentWhole} % som decimaltal.`;
    }
    return `Skriv decimaltallet ${formatPercentAsDecimalString(params.percentWhole)} som procent.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.direction === "to_decimal") {
      return { kind: "decimal", expected: params.percentWhole / 100, decimalPlaces: 2, absoluteTolerance: 0 };
    }
    return { kind: "decimal", expected: params.percentWhole, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const decimalStr = formatPercentAsDecimalString(params.percentWhole);
    const overHundredNote = params.percentWhole > 100 ? ` Bemærk at ${params.percentWhole} % er mere end helheden — det er helt muligt, det svarer bare til mere end 1 gang helheden.` : "";
    if (params.direction === "to_decimal") {
      return `Procent betyder hundrededele, så du dividerer med 100: ${params.percentWhole} % = ${params.percentWhole}/100 = ${decimalStr}.${overHundredNote}`;
    }
    return `Du ganger decimaltallet med 100 for at få procent: ${decimalStr} · 100 = ${params.percentWhole} %.${overHundredNote}`;
  },

  buildHintsDa(params) {
    if (params.direction === "to_decimal") {
      return ["Procent betyder \"per 100\". Divider procenttallet med 100 for at få decimaltallet."];
    }
    return ["Gang decimaltallet med 100 for at få procent."];
  },

  // Off by a factor of 10 in either direction — dividing/multiplying by
  // 10 instead of 100 — happens to land on the exact same wrong value
  // (percentWhole/10) for both directions, since to_percent's decimal
  // input is itself percentWhole/100. percentWhole is always >= 1, so
  // percentWhole/10 can never equal percentWhole/100 or percentWhole
  // itself — this wrong value never collides with either direction's
  // correct answer.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const offByTen = params.percentWhole / 10;
    if (Math.abs(num - offByTen) < 1e-9) {
      return "Det ligner, du har divideret/ganget med 10 i stedet for 100 — procent betyder hundrededele, ikke tiendedele.";
    }
    return undefined;
  },
};
