import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";
import { verifyNumericExpressionValue, verifyByRecomputation } from "../quality/reference-checks";

/**
 * Two HF-MAT-C-08 families sharing this file — converting a rente between
 * termin lengths via R=(1+r)ⁿ−1 (§08-08), and a fixed NEGATIVE rente, i.e.
 * a decaying capital with 0<F<1 (§08-09). Both legitimately involve an
 * irrational real-world rate (e.g. "≈0,949 % pr. måned") — the manuscript
 * itself rounds these to 2 decimals rather than pretending they terminate,
 * so the graded answer here is likewise the rounded value, computed the
 * same way it is displayed (never recovered through a second, separately
 * rounded step that could silently drift from it).
 */

function roundToOere(value: number): number {
  return Math.round(value * 100) / 100;
}

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// interest-rate.convert-periods.v1 — HF-MAT-C-08-08
// ---------------------------------------------------------------------------

type ConvertPeriodsDirection = "periodic_to_total" | "total_to_periodic";

export type InterestConvertPeriodsParams = { direction: ConvertPeriodsDirection; knownPercent: number; n: number };

function buildConvertPeriodsCandidate(rng: Rng): InterestConvertPeriodsParams {
  const direction: ConvertPeriodsDirection = rng() < 0.5 ? "periodic_to_total" : "total_to_periodic";
  const n = randInt(rng, 2, 12);
  const knownPercent = direction === "periodic_to_total" ? randInt(rng, 1, 5) : randInt(rng, 5, 40);
  return { direction, knownPercent, n };
}

function validateConvertPeriodsParams(params: InterestConvertPeriodsParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.n) || params.n < 2) issues.push("n must be an integer of at least 2");
  if (!Number.isInteger(params.knownPercent) || params.knownPercent <= 0) issues.push("knownPercent must be a positive integer");
  if (params.direction !== "periodic_to_total" && params.direction !== "total_to_periodic") issues.push("invalid direction");
  return issues;
}

export const interestConvertPeriodsFamily: ExerciseFamilyDefinition<InterestConvertPeriodsParams, DecimalField> = {
  familyId: "interest-rate.convert-periods.v1",
  generatorVersion: "interest-rate-convert-periods-v1",
  supportedLessonCodes: ["HF-MAT-C-08-08"],
  requiredConcepts: ["samlet-vaekstrate-R-1-plus-r-i-n-minus-1"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestConvertPeriodsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildConvertPeriodsCandidate(rng);
      if (validateConvertPeriodsParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-rate.convert-periods.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateConvertPeriodsParams,

  referenceCheck(params, answerKey) {
    const expr =
      params.direction === "periodic_to_total"
        ? `((1+${params.knownPercent}/100)^{${params.n}}-1)*100`
        : `((1+${params.knownPercent}/100)^{1/${params.n}}-1)*100`;
    return verifyNumericExpressionValue(expr, answerKey.expected, 0.01);
  },

  buildPromptDa(params) {
    if (params.direction === "periodic_to_total") {
      return `En konto får ${params.knownPercent} % i rente for hver af ${params.n} terminer i løbet af et år, og renten bliver stående på kontoen. Hvad er den samlede (effektive) rente for hele året, i procent? (Rund til 2 decimaler.)`;
    }
    return `En konto har en samlet (effektiv) rente på ${params.knownPercent} % om året, fordelt på ${params.n} lige store rentetilskrivninger. Hvad er den periodiske rente pr. tilskrivning, i procent? (Rund til 2 decimaler.)`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.direction === "periodic_to_total") {
      const expected = roundToOere((Math.pow(1 + params.knownPercent / 100, params.n) - 1) * 100);
      return { kind: "decimal", expected, decimalPlaces: 2, absoluteTolerance: 0 };
    }
    const expected = roundToOere((Math.pow(1 + params.knownPercent / 100, 1 / params.n) - 1) * 100);
    return { kind: "decimal", expected, decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.direction === "periodic_to_total") {
      const total = roundToOere((Math.pow(1 + params.knownPercent / 100, params.n) - 1) * 100);
      // "lidt" (a little) used to be a hardcoded, unconditional claim —
      // confirmed wrong for part of the real parameter range (knownPercent
      // up to 5, n up to 12 can produce a ~20-percentage-point gap, not a
      // small one). Stating the comparison without a magnitude claim
      // keeps the sentence true across the whole range.
      return `R = (1+r)ⁿ − 1 = (1+${formatNumberDa(params.knownPercent / 100)})^${params.n} − 1 ≈ ${formatNumberDa(total)} %. Bemærk at dette er mere end ${formatNumberDa(params.knownPercent * params.n)} % (summen af de enkelte renter) — det skyldes rentes rente: hver termin beregnes af den allerede voksede kapital.`;
    }
    const periodic = roundToOere((Math.pow(1 + params.knownPercent / 100, 1 / params.n) - 1) * 100);
    return `r = (1+R)^(1/n) − 1 = (1+${formatNumberDa(params.knownPercent / 100)})^(1/${params.n}) − 1 ≈ ${formatNumberDa(periodic)} %. Bemærk at dette er MINDRE end ${(params.knownPercent / params.n).toFixed(2).replace(".", ",")} % (den effektive rente divideret jævnt med ${params.n}) — igen på grund af rentes rente.`;
  },

  buildHintsDa(params) {
    if (params.direction === "periodic_to_total") {
      return [`Gang fremskrivningsfaktoren sammen ${params.n} gange: (1+r)ⁿ, og træk derefter 1 fra.`];
    }
    return [`Tag den ${params.n}.-rod af den samlede fremskrivningsfaktor (1+R), og træk derefter 1 fra.`];
  },
};

// ---------------------------------------------------------------------------
// interest-rate.negative-rate.v1 — HF-MAT-C-08-09
// ---------------------------------------------------------------------------

function amountAfterSigned(K0: number, percentSigned: number, n: number): number {
  return K0 * Math.pow(1 + percentSigned / 100, n);
}

function smallestNStrictlyBelow(K0: number, percentMagnitude: number, threshold: number): number {
  let n = 0;
  let amount = K0;
  while (!(amount < threshold) && n < 100) {
    n++;
    amount = amountAfterSigned(K0, -percentMagnitude, n);
  }
  return n;
}

export type InterestNegativeRateParams =
  | { mode: "capital_after_n"; K0: number; percentMagnitude: number; n: number }
  | { mode: "find_periods_below"; K0: number; percentMagnitude: number; threshold: number; targetN: number };

function buildNegativeRateCandidate(rng: Rng): InterestNegativeRateParams {
  const K0 = randInt(rng, 5, 50) * 100;
  const percentMagnitude = randInt(rng, 5, 40);
  if (rng() < 0.5) {
    const n = randInt(rng, 2, 6);
    return { mode: "capital_after_n", K0, percentMagnitude, n };
  }
  const targetN = randInt(rng, 2, 6);
  const prevAmount = amountAfterSigned(K0, -percentMagnitude, targetN - 1);
  const threshold = Math.floor(prevAmount);
  return { mode: "find_periods_below", K0, percentMagnitude, threshold, targetN };
}

function validateNegativeRateParams(params: InterestNegativeRateParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.K0) || params.K0 <= 0) issues.push("K0 must be a positive integer");
  if (!Number.isInteger(params.percentMagnitude) || params.percentMagnitude <= 0 || params.percentMagnitude >= 100) issues.push("percentMagnitude must be an integer in (0, 100)");
  if (params.mode === "capital_after_n") {
    if (!Number.isInteger(params.n) || params.n < 1) issues.push("n must be a positive integer");
    return issues;
  }
  if (!Number.isInteger(params.threshold) || params.threshold <= 0 || params.threshold >= params.K0) issues.push("threshold must be a positive whole number below K0");
  const prevAmount = amountAfterSigned(params.K0, -params.percentMagnitude, params.targetN - 1);
  const targetAmount = amountAfterSigned(params.K0, -params.percentMagnitude, params.targetN);
  if (prevAmount - params.threshold < 0.5) issues.push("threshold must be comfortably below the previous term's amount");
  if (params.threshold - targetAmount < 0.5) issues.push("threshold must be comfortably above the target term's amount");
  const computedN = smallestNStrictlyBelow(params.K0, params.percentMagnitude, params.threshold);
  if (computedN !== params.targetN) issues.push("targetN must be the true smallest n with the capital strictly below the threshold");
  return issues;
}

export const interestNegativeRateFamily: ExerciseFamilyDefinition<InterestNegativeRateParams, DecimalField> = {
  familyId: "interest-rate.negative-rate.v1",
  generatorVersion: "interest-rate-negative-rate-v1",
  supportedLessonCodes: ["HF-MAT-C-08-09"],
  requiredConcepts: ["negativ-rente-fremskrivningsfaktor-under-1"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestNegativeRateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildNegativeRateCandidate(rng);
      if (validateNegativeRateParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-rate.negative-rate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateNegativeRateParams,

  referenceCheck(params, answerKey) {
    if (params.mode === "capital_after_n") {
      return verifyNumericExpressionValue(`${params.K0}*(1-${params.percentMagnitude}/100)^{${params.n}}`, answerKey.expected, 0.01);
    }
    const prevAmount = params.K0 * Math.pow(1 - params.percentMagnitude / 100, params.targetN - 1);
    const targetAmount = params.K0 * Math.pow(1 - params.percentMagnitude / 100, params.targetN);
    if (prevAmount < params.threshold) {
      return { ok: false, detail: `amount after ${params.targetN - 1} periods (${prevAmount}) is already below threshold ${params.threshold}` };
    }
    if (targetAmount >= params.threshold) {
      return { ok: false, detail: `amount after ${params.targetN} periods (${targetAmount}) has not yet dropped below threshold ${params.threshold}` };
    }
    return verifyByRecomputation(answerKey.expected, params.targetN, 0, "interest-rate.negative-rate find_periods_below boundary check");
  },

  buildPromptDa(params) {
    if (params.mode === "capital_after_n") {
      return `Du har ${formatKr(params.K0)} på en konto, der falder med ${params.percentMagnitude} % om året (en tænkt, fast negativ rente). Hvor stort er beløbet efter ${params.n} år?`;
    }
    return `Du har ${formatKr(params.K0)} på en konto, der falder med ${params.percentMagnitude} % om året (en tænkt, fast negativ rente), tilskrevet én gang om året. Efter hvor mange hele år er beløbet først kommet under ${formatKr(params.threshold)}?`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.mode === "capital_after_n") {
      const expected = roundToOere(amountAfterSigned(params.K0, -params.percentMagnitude, params.n));
      return { kind: "decimal", expected, decimalPlaces: 2, absoluteTolerance: 0 };
    }
    return { kind: "decimal", expected: params.targetN, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    // Rounded before display — same floating-point artifact class as
    // interest-formula.capital-growth.v1 (e.g. percentMagnitude=18 would
    // otherwise show "0,8200000000000001").
    const factor = Math.round((1 - params.percentMagnitude / 100) * 100) / 100;
    if (params.mode === "capital_after_n") {
      const expected = roundToOere(amountAfterSigned(params.K0, -params.percentMagnitude, params.n));
      return `Fremskrivningsfaktoren er F = 1 + r = 1 − ${formatNumberDa(params.percentMagnitude / 100)} = ${formatNumberDa(factor)}. K = K₀ · Fⁿ = ${params.K0} · ${formatNumberDa(factor)}^${params.n} = ${formatKr(expected)}`;
    }
    const prevAmount = roundToOere(amountAfterSigned(params.K0, -params.percentMagnitude, params.targetN - 1));
    const targetAmount = roundToOere(amountAfterSigned(params.K0, -params.percentMagnitude, params.targetN));
    return `Fremskrivningsfaktoren er F = ${formatNumberDa(factor)} (mellem 0 og 1, da renten er negativ). Efter ${params.targetN - 1} år er der stadig ${formatKr(prevAmount)} (ikke under grænsen endnu). Efter ${params.targetN} år er der ${formatKr(targetAmount)} (under grænsen). Derfor er svaret ${params.targetN} hele år.`;
  },

  buildHintsDa(params) {
    const factor = Math.round((1 - params.percentMagnitude / 100) * 100) / 100;
    if (params.mode === "capital_after_n") {
      return [`Fremskrivningsfaktoren er F = 1 + r = ${formatNumberDa(factor)}, hvor r er negativ. Brug K = K₀ · Fⁿ.`];
    }
    return ["Beregn kapitalen år for år, og find det første hele år, hvor beløbet er kommet under grænsen."];
  },
};
