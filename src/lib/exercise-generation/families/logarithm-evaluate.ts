import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * logarithm.evaluate.v1 — HF-MAT-C-12-01 ("Hvad er en logaritme?") and
 * HF-MAT-C-12-02 ("Sammenhæng mellem potenser og logaritmer"). Both
 * lessons ask for exactly the same computation (log(c)) — this one just
 * frames it as direct evaluation, that one as solving 10^x=c — so one
 * family with a `framing` param covers both, the same one-family-two-
 * framings pattern `exponential-function.growth-factor.v1` already
 * established for HF-MAT-C-11-02/05. Two independently-varying axes:
 * `framing` (evaluate vs. equation) and `isRoundPower` (an exact integer
 * power of 10, answer known exactly with no floating-point roundtrip
 * risk, vs. a "needs a digital tool" case, answer rounded to 3
 * decimals — matching the manuscript's own "cirka 1,301"/"cirka 2,699"
 * convention).
 */

const MAX_GENERATION_ATTEMPTS = 20;
const ROUND_POWER_VALUES = [10, 100, 1000, 1, 1 / 10] as const;

export type LogarithmEvaluateParams =
  | { framing: "evaluate" | "equation"; isRoundPower: true; exponent: number; c: number }
  | { framing: "evaluate" | "equation"; isRoundPower: false; c: number };

function buildCandidate(rng: Rng): LogarithmEvaluateParams {
  const framing: "evaluate" | "equation" = rng() < 0.5 ? "evaluate" : "equation";
  if (rng() < 0.5) {
    const exponent = randInt(rng, -3, 4);
    return { framing, isRoundPower: true, exponent, c: Math.pow(10, exponent) };
  }
  const c = randInt(rng, 2, 9999);
  return { framing, isRoundPower: false, c };
}

function validateParams(params: LogarithmEvaluateParams): string[] {
  const issues: string[] = [];
  if (params.c <= 0) issues.push("c must be positive");
  if (params.isRoundPower) {
    if (!Number.isInteger(params.exponent)) issues.push("exponent must be an integer when isRoundPower");
    if (Math.abs(Math.pow(10, params.exponent) - params.c) > 1e-9) issues.push("c must equal 10^exponent when isRoundPower");
  } else {
    if (!Number.isInteger(params.c)) issues.push("c must be an integer for the non-round case");
    if ((ROUND_POWER_VALUES as readonly number[]).includes(params.c)) issues.push("c accidentally landed on an exact power of 10 — should use isRoundPower instead");
  }
  return issues;
}

function roundTo3(value: number): number {
  return Math.round(value * 1000) / 1000;
}

function formatC(c: number): string {
  return c.toString().replace(".", ",");
}

export const logarithmEvaluateFamily: ExerciseFamilyDefinition<LogarithmEvaluateParams, DecimalField> = {
  familyId: "logarithm.evaluate.v1",
  generatorVersion: "logarithm-evaluate-v1",
  supportedLessonCodes: ["HF-MAT-C-12-01", "HF-MAT-C-12-02"],
  requiredConcepts: ["titalslogaritme-log-c", "10-opl-x-lig-c-ssvarer-til-x-lig-log-c"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): LogarithmEvaluateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("logarithm.evaluate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // `\log` (LaTeX backslash form) — bare "log" parses as three implicitly-
  // multiplied one-letter variables to the compute-engine LaTeX parser and
  // silently cancels out of any ratio, confirmed the hard way earlier this
  // session (exponential-function.doubling-constant.v1's own referenceCheck).
  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`\\log(${params.c})`, answerKey.expected, params.isRoundPower ? 1e-9 : 0.001);
  },

  buildPromptDa(params) {
    const toolNote = params.isRoundPower ? "" : " Brug et digitalt værktøj, og angiv svaret med 3 decimaler.";
    if (params.framing === "evaluate") return `Hvad er log(${formatC(params.c)})?${toolNote}`;
    return `Løs ligningen 10^x = ${formatC(params.c)} for x.${toolNote}`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.isRoundPower) return { kind: "decimal", expected: params.exponent, decimalPlaces: 0, absoluteTolerance: 0 };
    return { kind: "decimal", expected: roundTo3(Math.log10(params.c)), decimalPlaces: 3, absoluteTolerance: 0.001 };
  },

  buildExplanationDa(params) {
    if (params.isRoundPower) {
      return `log(${formatC(params.c)}) = ${params.exponent}, fordi 10^${params.exponent} = ${formatC(params.c)}.`;
    }
    const value = roundTo3(Math.log10(params.c));
    return `${formatC(params.c)} er ikke en eksakt potens af 10, så vi bruger et digitalt værktøj: log(${formatC(params.c)}) ≈ ${value.toFixed(3).replace(".", ",")}.`;
  },

  buildHintsDa(params) {
    if (params.isRoundPower) return ["Find den eksponent, 10 skal opløftes i, for at give tallet — log(c) ER netop denne eksponent."];
    return ["Brug et digitalt værktøj til at finde log(c) — tallet er ikke en eksakt potens af 10."];
  },

  // A plausible specific slip for the round, negative-exponent case:
  // dropping the negative sign (answering the POSITIVE exponent that
  // would give 1/c instead of c).
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (!params.isRoundPower || params.exponent >= 0) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (Math.abs(num - -params.exponent) < 1e-9) {
      return `Det ligner, du har svaret med den positive eksponent, der giver 1/${formatC(params.c)}, i stedet for den negative eksponent, der faktisk giver ${formatC(params.c)}. Husk: et argument mindre end 1 giver en NEGATIV logaritme.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { framing: "evaluate", isRoundPower: true, exponent: 2, c: 100 },
      { framing: "evaluate", isRoundPower: true, exponent: -1, c: 0.1 },
      { framing: "equation", isRoundPower: false, c: 500 },
      { framing: "equation", isRoundPower: true, exponent: -2, c: 0.01 },
    ];
  },
};
