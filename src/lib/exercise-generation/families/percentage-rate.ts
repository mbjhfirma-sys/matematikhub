import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatKr } from "./money-format";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * Two HF-MAT-C-07 families sharing this file — vækstraten r = p/100
 * (§07-05) and fremskrivningsfaktoren F = 1+r (§07-06). Every value stays
 * an exact hundredths fraction because `percentSigned` is generated as an
 * integer and every other number is a pure integer-arithmetic function of
 * it, so a float division by 100 is the only floating-point operation
 * anywhere in this file — always exact to 2 decimals.
 */

function formatSignedDecimal(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  const abs = Math.abs(rounded).toFixed(2).replace(".", ",");
  return `${sign}${abs}`;
}

function formatDecimal2(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

function changePhrase(percentSigned: number): string {
  if (percentSigned > 0) return `en stigning på ${percentSigned} %`;
  if (percentSigned < 0) return `et fald på ${Math.abs(percentSigned)} %`;
  return "ingen ændring";
}

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// percentage-rate.growth-rate.v1 — HF-MAT-C-07-05
// ---------------------------------------------------------------------------

type GrowthRateDirection = "percent_to_rate" | "rate_to_change";

export type PercentageGrowthRateParams = { direction: GrowthRateDirection; percentSigned: number; baseAmount: number };

function buildGrowthRateCandidate(rng: Rng): PercentageGrowthRateParams {
  const direction: GrowthRateDirection = rng() < 0.5 ? "percent_to_rate" : "rate_to_change";
  const percentSigned = randInt(rng, -60, 60);
  const baseAmount = randInt(rng, 5, 500) * 10;
  return { direction, percentSigned, baseAmount };
}

function validateGrowthRateParams(params: PercentageGrowthRateParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.percentSigned) || params.percentSigned < -100) issues.push("percentSigned must be an integer greater than -100");
  if (!Number.isInteger(params.baseAmount) || params.baseAmount <= 0) issues.push("baseAmount must be a positive integer");
  if (params.direction !== "percent_to_rate" && params.direction !== "rate_to_change") issues.push("invalid direction");
  return issues;
}

export const percentageGrowthRateFamily: ExerciseFamilyDefinition<PercentageGrowthRateParams, DecimalField> = {
  familyId: "percentage-rate.growth-rate.v1",
  generatorVersion: "percentage-rate-growth-rate-v1",
  supportedLessonCodes: ["HF-MAT-C-07-05"],
  requiredConcepts: ["vaekstrate-r"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageGrowthRateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildGrowthRateCandidate(rng);
      if (validateGrowthRateParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-rate.growth-rate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateGrowthRateParams,

  referenceCheck(params, answerKey) {
    const expr = params.direction === "percent_to_rate" ? `${params.percentSigned}/100` : `(${params.percentSigned}*${params.baseAmount})/100`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    if (params.direction === "percent_to_rate") {
      return `En størrelse ændres med ${changePhrase(params.percentSigned)}. Skriv vækstraten r som decimaltal (husk fortegn, hvis der er tale om et fald).`;
    }
    const r = formatSignedDecimal(params.percentSigned / 100);
    return `En konto med ${formatKr(params.baseAmount)} har en vækstrate på r = ${r}. Hvor mange kroner ændres beløbet med? (Skriv et negativt tal, hvis beløbet falder.)`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.direction === "percent_to_rate") {
      return { kind: "decimal", expected: params.percentSigned / 100, decimalPlaces: 2, absoluteTolerance: 0 };
    }
    return { kind: "decimal", expected: (params.percentSigned * params.baseAmount) / 100, decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const r = params.percentSigned / 100;
    if (params.direction === "percent_to_rate") {
      const signNote = params.percentSigned >= 0 ? "Et positivt r betyder en stigning." : "Et negativt r betyder et fald.";
      // Danish minus ("−"), not a bare JS-native hyphen, for consistency
      // with formatSignedDecimal's own result later in the same sentence.
      const pDisplay = params.percentSigned < 0 ? `−${Math.abs(params.percentSigned)}` : `${params.percentSigned}`;
      return `Vækstraten findes med r = p/100 = ${pDisplay}/100 = ${formatSignedDecimal(r)}. ${signNote}`;
    }
    const change = (params.percentSigned * params.baseAmount) / 100;
    return `Den absolutte ændring findes ved r · beløb = ${formatSignedDecimal(r)} · ${params.baseAmount} = ${formatSignedDecimal(change)} kr.`;
  },

  buildHintsDa(params) {
    if (params.direction === "percent_to_rate") {
      return ["Vækstraten r er den procentvise ændring skrevet som decimaltal: r = p/100. Husk fortegnet, hvis det er et fald."];
    }
    return [`Den absolutte ændring er vækstraten gange beløbet: r · ${params.baseAmount}.`];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (params.direction === "percent_to_rate") {
      // Forgot to divide by 100 at all — wrote the percent number itself.
      if (params.percentSigned === 0) return undefined; // r = 0 either way, nothing to distinguish
      if (Math.abs(num - params.percentSigned) < 1e-9) {
        return `Det ligner, du har skrevet procenttallet direkte (${params.percentSigned}) i stedet for at omregne det til decimaltal: r = ${params.percentSigned}/100.`;
      }
      return undefined;
    }
    // "rate_to_change": forgot that the shown r is already p/100, and
    // multiplied by 100 again — equivalent to using the raw percent
    // number instead of r.
    const usedPercentDirectly = params.percentSigned * params.baseAmount;
    const correct = (params.percentSigned * params.baseAmount) / 100;
    if (usedPercentDirectly === correct) return undefined; // only possible if percentSigned is 0
    if (Math.abs(num - usedPercentDirectly) < 1e-9) {
      return "Det ligner, du har ganget procenttallet direkte med beløbet, i stedet for at bruge vækstraten r (som allerede er omregnet til decimaltal).";
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// percentage-rate.growth-factor.v1 — HF-MAT-C-07-06
// ---------------------------------------------------------------------------

type GrowthFactorDirection = "rate_to_factor" | "factor_to_rate";

export type PercentageGrowthFactorParams = { direction: GrowthFactorDirection; percentSigned: number };

function buildGrowthFactorCandidate(rng: Rng): PercentageGrowthFactorParams {
  const direction: GrowthFactorDirection = rng() < 0.5 ? "rate_to_factor" : "factor_to_rate";
  const percentSigned = randInt(rng, -80, 120);
  return { direction, percentSigned };
}

function validateGrowthFactorParams(params: PercentageGrowthFactorParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.percentSigned) || params.percentSigned <= -100) issues.push("percentSigned must be an integer greater than -100");
  if (params.direction !== "rate_to_factor" && params.direction !== "factor_to_rate") issues.push("invalid direction");
  return issues;
}

export const percentageGrowthFactorFamily: ExerciseFamilyDefinition<PercentageGrowthFactorParams, DecimalField> = {
  familyId: "percentage-rate.growth-factor.v1",
  generatorVersion: "percentage-rate-growth-factor-v1",
  supportedLessonCodes: ["HF-MAT-C-07-06"],
  requiredConcepts: ["fremskrivningsfaktor-F"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageGrowthFactorParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildGrowthFactorCandidate(rng);
      if (validateGrowthFactorParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-rate.growth-factor.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateGrowthFactorParams,

  referenceCheck(params, answerKey) {
    const expr = params.direction === "rate_to_factor" ? `1+${params.percentSigned}/100` : `(${params.percentSigned})`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    const factor = 1 + params.percentSigned / 100;
    if (params.direction === "rate_to_factor") {
      return `En størrelse ændres med ${changePhrase(params.percentSigned)}. Skriv fremskrivningsfaktoren F (brug F = 1 + r).`;
    }
    return `Fremskrivningsfaktoren for en størrelse er F = ${formatDecimal2(factor)}. Hvor mange procent er størrelsen ændret med? (Skriv med fortegn, hvis det er et fald.)`;
  },

  buildAnswerKey(params): DecimalField {
    const factor = 1 + params.percentSigned / 100;
    if (params.direction === "rate_to_factor") {
      return { kind: "decimal", expected: factor, decimalPlaces: 2, absoluteTolerance: 0 };
    }
    return { kind: "decimal", expected: params.percentSigned, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const r = params.percentSigned / 100;
    const factor = 1 + r;
    if (params.direction === "rate_to_factor") {
      const note = factor > 1 ? "Da F er større end 1, er der tale om vækst." : factor < 1 ? "Da F er mindre end 1, er der tale om et fald." : "Da F er lig 1, sker der ingen ændring.";
      // formatSignedDecimal already carries its own sign ("+1,20" or
      // "−0,70") — a hardcoded "+" in front of it used to double up into
      // "1 + +1,20" or "1 + −0,70". Confirmed reproducible in both
      // examples captured during review.
      return `F = 1 + r = 1 ${formatSignedDecimal(r)} = ${formatDecimal2(factor)}. ${note}`;
    }
    return `r = F − 1 = ${formatDecimal2(factor)} − 1 = ${formatSignedDecimal(r)}. Gang med 100 for at få procent: ${params.percentSigned} %. Bemærk at F under 1 betyder et fald på (1−F)·100 procent — IKKE at der er "F·100 procent fald".`;
  },

  buildHintsDa(params) {
    if (params.direction === "rate_to_factor") {
      return ["Fremskrivningsfaktoren er F = 1 + r, hvor r er vækstraten som decimaltal."];
    }
    return ["Find først r ved at trække 1 fra F (r = F − 1), og gang derefter med 100 for at få procent."];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const r = params.percentSigned / 100;
    if (params.direction === "rate_to_factor") {
      // Forgot the "+1" — answered the rate itself instead of the factor.
      if (Math.abs(num - r) < 1e-9) {
        return `Det ligner, du har svaret med vækstraten r = ${r} i stedet for fremskrivningsfaktoren F = 1 + r. Husk at lægge 1 til.`;
      }
      return undefined;
    }
    // "factor_to_rate": multiplied the factor by 100 instead of first
    // subtracting 1 — e.g. read F = 1,08 as "108 %" instead of "+8 %".
    const factor = 1 + r;
    const misreadAsPercent = factor * 100;
    if (Math.abs(num - misreadAsPercent) < 1e-9) {
      return `Det ligner, du har ganget F med 100 direkte (${misreadAsPercent} %) i stedet for først at trække 1 fra: r = F − 1 = ${r}, altså ${params.percentSigned} %.`;
    }
    return undefined;
  },
};
