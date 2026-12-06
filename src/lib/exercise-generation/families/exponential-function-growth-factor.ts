import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * exponential-function.growth-factor.v1 — HF-MAT-C-11-02
 * ("Fremskrivningsfaktoren a") and HF-MAT-C-11-05 ("Sammenhæng mellem
 * fremskrivningsfaktor og vækstrate"). Mathematically the IDENTICAL
 * formula `percentage-rate.growth-factor.v1` (HF-MAT-C-07-06) already
 * implements (a=1+r / r=a-1), but that family's own prompt text is
 * hardwired to the letter "F" and a generic "en størrelse ændres
 * med..." framing — this chapter's own manuscript always calls the same
 * concept "a" and frames it via a concrete growing/shrinking quantity, so
 * reusing that family's prompt verbatim would show students the wrong
 * letter for what their own lesson just taught. New family, same
 * one-line formula, "a" notation throughout — not a logic duplication of
 * anything nontrivial. Appended HF-MAT-C-11-05 at the end of
 * supportedLessonCodes deliberately (computeFamilyContentHash only
 * hashes supportedLessonCodes[0]'s own lesson context), the same
 * reuse-across-lessons pattern `linear-function.slope-from-points.v1`
 * already established.
 */

const MAX_GENERATION_ATTEMPTS = 20;

type GrowthFactorDirection = "rate_to_factor" | "factor_to_rate";

export type ExponentialGrowthFactorParams = { direction: GrowthFactorDirection; percentSigned: number };

function buildCandidate(rng: Rng): ExponentialGrowthFactorParams {
  const direction: GrowthFactorDirection = rng() < 0.5 ? "rate_to_factor" : "factor_to_rate";
  let percentSigned = randInt(rng, -80, 120);
  if (percentSigned === 0) percentSigned = 10;
  return { direction, percentSigned };
}

function validateParams(params: ExponentialGrowthFactorParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.percentSigned) || params.percentSigned === 0 || params.percentSigned <= -100) issues.push("percentSigned must be a non-zero integer greater than -100");
  return issues;
}

function formatSignedDecimal(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
  return `${sign}${Math.abs(rounded).toFixed(2).replace(".", ",")}`;
}

function formatDecimal2(value: number): string {
  return value.toFixed(2).replace(".", ",");
}

function changePhrase(percentSigned: number): string {
  return percentSigned > 0 ? `vokser med ${percentSigned} %` : `falder med ${Math.abs(percentSigned)} %`;
}

export const exponentialFunctionGrowthFactorFamily: ExerciseFamilyDefinition<ExponentialGrowthFactorParams, DecimalField> = {
  familyId: "exponential-function.growth-factor.v1",
  generatorVersion: "exponential-function-growth-factor-v1",
  supportedLessonCodes: ["HF-MAT-C-11-02", "HF-MAT-C-11-05"],
  requiredConcepts: ["fremskrivningsfaktor-a", "a-lig-1-plus-r"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialGrowthFactorParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.growth-factor.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expr = params.direction === "rate_to_factor" ? `1+${params.percentSigned}/100` : `(${params.percentSigned})`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    const factor = 1 + params.percentSigned / 100;
    if (params.direction === "rate_to_factor") {
      return `En mængde udvikler sig eksponentielt og ${changePhrase(params.percentSigned)} pr. x-enhed. Skriv fremskrivningsfaktoren a (brug a = 1 + r).`;
    }
    return `En eksponentiel funktion har fremskrivningsfaktoren a = ${formatDecimal2(factor)}. Hvor mange procent vokser eller falder funktionsværdien pr. x-enhed? (Skriv med fortegn, hvis det er et fald.)`;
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
      const note = factor > 1 ? "Da a er større end 1, er der tale om vækst." : "Da a er mindre end 1, er der tale om fald.";
      return `a = 1 + r = 1 ${formatSignedDecimal(r)} = ${formatDecimal2(factor)}. ${note}`;
    }
    return `r = a − 1 = ${formatDecimal2(factor)} − 1 = ${formatSignedDecimal(r)}. Gang med 100 for at få procent: ${params.percentSigned} %. Bemærk at a under 1 betyder et fald på (1−a)·100 procent — IKKE at der er "a·100 procent fald".`;
  },

  buildHintsDa(params) {
    if (params.direction === "rate_to_factor") return ["Fremskrivningsfaktoren er a = 1 + r, hvor r er den procentvise ændring som decimaltal."];
    return ["Find først r ved at trække 1 fra a (r = a − 1), og gang derefter med 100 for at få procent."];
  },

  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const r = params.percentSigned / 100;
    if (params.direction === "rate_to_factor") {
      if (Math.abs(num - r) < 1e-9) {
        return `Det ligner, du har svaret med den procentvise ændring r = ${r} i stedet for fremskrivningsfaktoren a = 1 + r. Husk at lægge 1 til.`;
      }
      return undefined;
    }
    const factor = 1 + r;
    const misreadAsPercent = factor * 100;
    if (Math.abs(num - misreadAsPercent) < 1e-9) {
      return `Det ligner, du har ganget a med 100 direkte (${misreadAsPercent} %) i stedet for først at trække 1 fra: r = a − 1 = ${r}, altså ${params.percentSigned} %.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { direction: "rate_to_factor", percentSigned: -99 },
      { direction: "factor_to_rate", percentSigned: 120 },
    ];
  },
};
