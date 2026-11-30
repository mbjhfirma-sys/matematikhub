import type { ValidationResult } from "./linear-equations";
import type { ModellingTaskAnswerKey } from "@/lib/db/schema";

export type ModellingTaskSubmission = {
  // Accepts Danish decimal comma as well as a plain dot — the same
  // decimalSeparator convention MathLive is configured for elsewhere.
  ratePercentRaw: string;
  predictedValueRaw: string;
  isGrowth: boolean | null;
};

export type ModellingFieldResults = { rate: boolean; prediction: boolean; growth: boolean };

const RATE_TOLERANCE_PP = 0.5; // percentage points
const PREDICTION_RELATIVE_TOLERANCE = 0.03; // 3%
const PREDICTION_MIN_ABSOLUTE_TOLERANCE = 2;

function parseDanishNumber(raw: string): number | null {
  const trimmed = raw.trim().replace(",", ".").replace(/\s/g, "");
  if (!trimmed) return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

/**
 * The "reliable subset" validator for modelling_task (F06) — a genuinely
 * different grading shape from every other activity type: three
 * independently-checked numeric/boolean fields instead of one LaTeX
 * expression, since a real delprøve-2 item asks several sub-questions
 * about the same scenario. Tolerant by design (rate ±0.5 percentage
 * points, prediction within 3% or 2 units) because the answer key itself
 * is derived from rounded, real-looking data — see generateModellingTask —
 * so a student working the data correctly will rarely land on the exact
 * same decimal the generator's own re-derivation produced.
 */
export function validateModellingTask(
  submission: ModellingTaskSubmission,
  answerKey: ModellingTaskAnswerKey,
): { result: ValidationResult; detailDa: string; fieldResults: ModellingFieldResults } {
  const rate = parseDanishNumber(submission.ratePercentRaw);
  const prediction = parseDanishNumber(submission.predictedValueRaw);

  if (rate === null || prediction === null || submission.isGrowth === null) {
    return {
      result: "uncertain",
      detailDa: "Udfyld alle tre felter — vækstrate, forudsigelse og vækst/aftagende — for at få dit svar bedømt.",
      fieldResults: {
        rate: rate !== null && Math.abs(rate - answerKey.growthRatePercent) <= RATE_TOLERANCE_PP,
        prediction:
          prediction !== null &&
          Math.abs(prediction - answerKey.predictedValue) <=
            Math.max(PREDICTION_MIN_ABSOLUTE_TOLERANCE, Math.abs(answerKey.predictedValue) * PREDICTION_RELATIVE_TOLERANCE),
        growth: submission.isGrowth !== null && submission.isGrowth === answerKey.isGrowth,
      },
    };
  }

  const fieldResults: ModellingFieldResults = {
    rate: Math.abs(rate - answerKey.growthRatePercent) <= RATE_TOLERANCE_PP,
    prediction:
      Math.abs(prediction - answerKey.predictedValue) <=
      Math.max(PREDICTION_MIN_ABSOLUTE_TOLERANCE, Math.abs(answerKey.predictedValue) * PREDICTION_RELATIVE_TOLERANCE),
    growth: submission.isGrowth === answerKey.isGrowth,
  };

  const correctCount = Object.values(fieldResults).filter(Boolean).length;

  if (correctCount === 3) {
    return { result: "correct", detailDa: "Rigtigt — alle tre dele af besvarelsen stemmer.", fieldResults };
  }
  if (correctCount === 0) {
    return {
      result: "arithmetic_slip",
      detailDa: "Ingen af de tre dele stemmer endnu. Tjek, hvordan du bruger de to datapunkter til at bestemme udviklingen.",
      fieldResults,
    };
  }
  return {
    result: "arithmetic_slip",
    detailDa: "Nogle dele af besvarelsen er rigtige, men ikke alle — se hvilke felter der er markeret, og prøv igen.",
    fieldResults,
  };
}
