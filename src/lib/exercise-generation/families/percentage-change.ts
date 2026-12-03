import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";
import { verifyNumericExpressionValue, verifyByRecomputation } from "../quality/reference-checks";

/**
 * Three HF-MAT-C-07 families sharing this file — apply a fremskrivnings-
 * faktor to find a slutværdi (§07-07), find the vækstrate between two
 * known values (§07-08), and compose two successive percentage changes
 * (§07-09). As in the other chapter-07 files, every generated number is a
 * pure integer-arithmetic function of a handful of generated integers, so
 * every displayed and graded value is exact to its stated decimal count —
 * never a rounded approximation of a repeating decimal.
 */

function formatSignedDecimal(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const sign = rounded > 0 ? "+" : rounded < 0 ? "-" : "";
  const abs = Math.abs(rounded).toFixed(2).replace(".", ",");
  return `${sign}${abs}`;
}

function changePhrase(percentSigned: number): string {
  if (percentSigned > 0) return `en stigning på ${percentSigned} %`;
  if (percentSigned < 0) return `et fald på ${Math.abs(percentSigned)} %`;
  return "ingen ændring";
}

function stepVerbPhrase(percentSigned: number): string {
  if (percentSigned > 0) return `stiger med ${percentSigned} %`;
  if (percentSigned < 0) return `falder med ${Math.abs(percentSigned)} %`;
  return "er uændret";
}

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// percentage-change.apply-factor.v1 — HF-MAT-C-07-07
// ---------------------------------------------------------------------------

type ApplyFactorScenario = { label: "price" | "salary" | "population" | "bicycle"; nounDa: string; unitless: boolean };

const APPLY_FACTOR_SCENARIOS: readonly ApplyFactorScenario[] = [
  { label: "price", nounDa: "pris", unitless: false },
  { label: "salary", nounDa: "løn", unitless: false },
  { label: "bicycle", nounDa: "cykel til prisen", unitless: false },
  { label: "population", nounDa: "befolkning", unitless: true },
];

const NICE_PERCENTS_FOR_POPULATION = [2, 4, 5, 8, 10, 20, 25, 40, 50] as const;

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}

export type PercentageApplyFactorParams = { scenario: ApplyFactorScenario; baseAmount: number; percentSigned: number };

function buildApplyFactorCandidate(rng: Rng): PercentageApplyFactorParams {
  const scenario = pick(rng, APPLY_FACTOR_SCENARIOS);
  if (scenario.unitless) {
    const percentSigned = pick(rng, NICE_PERCENTS_FOR_POPULATION) * (rng() < 0.5 ? 1 : -1);
    const factorPercent = 100 + percentSigned;
    const requiredMultiple = 100 / gcd(100, Math.abs(factorPercent) === 0 ? 100 : factorPercent);
    const baseAmount = requiredMultiple * randInt(rng, 5, 60);
    return { scenario, baseAmount, percentSigned };
  }
  const percentSigned = randInt(rng, -70, 70);
  const baseAmount = randInt(rng, 5, 500) * 10;
  return { scenario, baseAmount, percentSigned };
}

function validateApplyFactorParams(params: PercentageApplyFactorParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.percentSigned) || params.percentSigned <= -100) issues.push("percentSigned must be an integer greater than -100");
  if (!Number.isInteger(params.baseAmount) || params.baseAmount <= 0) issues.push("baseAmount must be a positive integer");
  if (params.scenario.unitless && (params.baseAmount * (100 + params.percentSigned)) % 100 !== 0) {
    issues.push("a count scenario must produce a whole-number answer");
  }
  return issues;
}

export const percentageApplyFactorFamily: ExerciseFamilyDefinition<PercentageApplyFactorParams, DecimalField> = {
  familyId: "percentage-change.apply-factor.v1",
  generatorVersion: "percentage-change-apply-factor-v1",
  supportedLessonCodes: ["HF-MAT-C-07-07"],
  requiredConcepts: ["slutvaerdi-S-B-F"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageApplyFactorParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildApplyFactorCandidate(rng);
      if (validateApplyFactorParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-change.apply-factor.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateApplyFactorParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.baseAmount}*(100+${params.percentSigned}))/100`, answerKey.expected, 1e-6);
  },

  buildPromptDa(params) {
    const change = changePhrase(params.percentSigned);
    switch (params.scenario.label) {
      case "population":
        return `En by har ${params.baseAmount} indbyggere. Befolkningen ændres med ${change}. Hvor mange indbyggere er der efter ændringen?`;
      case "salary":
        return `En løn på ${formatKr(params.baseAmount)} om måneden ændres med ${change}. Hvad er den nye løn?`;
      case "bicycle":
        return `En cykel koster ${formatKr(params.baseAmount)} Prisen ændres med ${change}. Hvad er den nye pris?`;
      case "price":
        return `En vare koster ${formatKr(params.baseAmount)} Prisen ændres med ${change}. Hvad er den nye pris?`;
    }
  },

  buildAnswerKey(params): DecimalField {
    const expected = (params.baseAmount * (100 + params.percentSigned)) / 100;
    return { kind: "decimal", expected, decimalPlaces: params.scenario.unitless ? 0 : 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    // Confirmed reproducible bug: 1 + percentSigned/100 is not exactly
    // representable in binary floating point for most integer percents
    // (e.g. percentSigned=-58 produced 0.42000000000000004) —
    // formatNumberDa's own contract explicitly requires the caller to
    // round first; it only fixes the decimal separator, never rounds.
    // Rounding to 2 decimals (percentSigned is always an integer, so the
    // true factor always has at most 2 decimal digits) fixes it.
    const factor = Math.round((1 + params.percentSigned / 100) * 100) / 100;
    const expected = (params.baseAmount * (100 + params.percentSigned)) / 100;
    // Also fixes the same double-period bug found in
    // percentage-calculate.of-quantity.v1: "unit" must not carry its own
    // trailing "." when the template appends one right after it.
    const unit = params.scenario.unitless ? "" : " kr";
    return `S = B · (1+r) = ${params.baseAmount} · ${formatNumberDa(factor)} = ${formatNumberDa(expected)}${unit}.`;
  },

  buildHintsDa(params) {
    const factor = Math.round((1 + params.percentSigned / 100) * 100) / 100;
    return [`Brug S = B · F, hvor F = 1 + r = ${formatNumberDa(factor)}. Multiplicer den oprindelige størrelse med F.`];
  },

  // Answered with the absolute CHANGE (B · r) instead of the new total
  // (B · F) — forgetting that S is the whole new amount, not just how
  // much it moved by. Only possible to confuse when percentSigned != 0
  // (otherwise both formulas agree the change is 0, but S still equals B
  // either way, so there's nothing to misdiagnose).
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.percentSigned === 0) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const changeOnly = (params.baseAmount * params.percentSigned) / 100;
    if (Math.abs(num - changeOnly) < 1e-9) {
      return "Det ligner, du har beregnet ÆNDRINGEN (B · r) i stedet for den nye samlede værdi (B · F) — opgaven spørger om den nye værdi, ikke kun hvor meget den ændrede sig med.";
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// percentage-change.find-rate.v1 — HF-MAT-C-07-08
// ---------------------------------------------------------------------------

type FindRateAnswerUnit = "rate" | "percent";

export type PercentageFindRateParams = { before: number; percentSigned: number; answerUnit: FindRateAnswerUnit };

function buildFindRateCandidate(rng: Rng): PercentageFindRateParams {
  const before = randInt(rng, 10, 400) * 10;
  const percentSigned = (() => {
    let p = randInt(rng, -70, 70);
    if (p === 0) p = 10;
    return p;
  })();
  const answerUnit: FindRateAnswerUnit = rng() < 0.5 ? "rate" : "percent";
  return { before, percentSigned, answerUnit };
}

function validateFindRateParams(params: PercentageFindRateParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.before) || params.before <= 0) issues.push("before must be a positive integer");
  if (!Number.isInteger(params.percentSigned) || params.percentSigned === 0 || params.percentSigned <= -100) issues.push("percentSigned must be a non-zero integer greater than -100");
  return issues;
}

export const percentageFindRateFamily: ExerciseFamilyDefinition<PercentageFindRateParams, DecimalField> = {
  familyId: "percentage-change.find-rate.v1",
  generatorVersion: "percentage-change-find-rate-v1",
  supportedLessonCodes: ["HF-MAT-C-07-08"],
  requiredConcepts: ["relativ-aendring-r-S-B"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageFindRateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildFindRateCandidate(rng);
      if (validateFindRateParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-change.find-rate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateFindRateParams,

  // Recomputes via the inverse relationship r = S/B − 1 (division, not
  // the generator's own forward multiplication) — independent of
  // `(before*(100+percentSigned))/100`'s own derivation of "after".
  referenceCheck(params, answerKey) {
    const after = (params.before * (100 + params.percentSigned)) / 100;
    const recomputedRate = after / params.before - 1;
    const recomputedValue = params.answerUnit === "rate" ? recomputedRate : recomputedRate * 100;
    return verifyByRecomputation(answerKey.expected, recomputedValue, 1e-6, "percentage-change.find-rate: S/B - 1");
  },

  buildPromptDa(params) {
    const afterNumerator = params.before * (100 + params.percentSigned);
    const after = afterNumerator / 100;
    const question = params.answerUnit === "rate" ? "den procentvise ændring, udtrykt som vækstraten r (decimaltal med fortegn)" : "den procentvise ændring i procent (med fortegn, hvis det er et fald)";
    return `En pris var før ${formatKr(params.before)} og er nu ${formatKr(after)} Hvad er ${question}?`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.answerUnit === "rate") {
      return { kind: "decimal", expected: params.percentSigned / 100, decimalPlaces: 2, absoluteTolerance: 0 };
    }
    return { kind: "decimal", expected: params.percentSigned, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const after = (params.before * (100 + params.percentSigned)) / 100;
    const r = params.percentSigned / 100;
    return `r = S/B − 1 = ${formatNumberDa(after)}/${params.before} − 1 = ${formatSignedDecimal(r)}, altså ${params.percentSigned} %. Bemærk at nævneren er begyndelsesværdien (${params.before}), ikke slutværdien — hvis du gik den modsatte vej (fra ${formatNumberDa(after)} til ${params.before}), ville grundlaget være ${formatNumberDa(after)}, og du ville få en anden procentvis ændring.`;
  },

  buildHintsDa(params) {
    return [`Brug r = S/B − 1, hvor B = ${params.before} er begyndelsesværdien og S er slutværdien. Nævneren er altid begyndelsesværdien.`];
  },

  // Divided by the AFTER value instead of the before value — the same
  // mistake buildExplanationDa already warns about. percentSigned != 0
  // (enforced by validateParams) guarantees before != after, so this
  // wrong-denominator formula can never coincide with the correct one.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const after = (params.before * (100 + params.percentSigned)) / 100;
    const wrongPercent = ((after - params.before) * 100) / after;
    const wrongValue = params.answerUnit === "rate" ? wrongPercent / 100 : wrongPercent;
    if (Math.abs(num - wrongValue) < 1e-9) {
      return "Det ligner, du har divideret med slutværdien i stedet for begyndelsesværdien — nævneren i r = S/B − 1 er altid begyndelsesværdien (B), ikke slutværdien.";
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// percentage-change.repeated.v1 — HF-MAT-C-07-09
// ---------------------------------------------------------------------------

export type PercentageRepeatedParams = { baseAmount: number; percent1: number; percent2: number };

function buildRepeatedCandidate(rng: Rng): PercentageRepeatedParams {
  const nonZero = () => {
    let p = randInt(rng, -50, 50);
    if (p === 0) p = 10;
    return p;
  };
  const baseAmount = randInt(rng, 5, 200) * 10;
  return { baseAmount, percent1: nonZero(), percent2: nonZero() };
}

function validateRepeatedParams(params: PercentageRepeatedParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.baseAmount) || params.baseAmount <= 0) issues.push("baseAmount must be a positive integer");
  for (const p of [params.percent1, params.percent2]) {
    if (!Number.isInteger(p) || p === 0 || p <= -100) issues.push("each step percent must be a non-zero integer greater than -100");
  }
  return issues;
}

export const percentageRepeatedFamily: ExerciseFamilyDefinition<PercentageRepeatedParams, DecimalField> = {
  familyId: "percentage-change.repeated.v1",
  generatorVersion: "percentage-change-repeated-v1",
  supportedLessonCodes: ["HF-MAT-C-07-09"],
  requiredConcepts: ["gentagne-procentvise-aendringer"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PercentageRepeatedParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildRepeatedCandidate(rng);
      if (validateRepeatedParams(candidate).length === 0) return candidate;
    }
    throw new Error("percentage-change.repeated.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateRepeatedParams,

  // Recomputes via decimal growth factors (1+r) multiplied together,
  // independent of the generator's own percent-space integer formula
  // ((100+p1)*(100+p2)-10000)/100.
  referenceCheck(params, answerKey) {
    const f1 = 1 + params.percent1 / 100;
    const f2 = 1 + params.percent2 / 100;
    return verifyByRecomputation(answerKey.expected, (f1 * f2 - 1) * 100, 1e-6, "percentage-change.repeated: (F1*F2-1)*100");
  },

  buildPromptDa(params) {
    return `En vare til ${formatKr(params.baseAmount)} ${stepVerbPhrase(params.percent1)}. Bagefter ${stepVerbPhrase(params.percent2)} (regnet af den NYE pris). Hvad er den samlede procentvise ændring fra start til slut, i procent (med fortegn)?`;
  },

  buildAnswerKey(params): DecimalField {
    const netPercent = ((100 + params.percent1) * (100 + params.percent2) - 10000) / 100;
    return { kind: "decimal", expected: netPercent, decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    // Rounded before display — same floating-point artifact class fixed
    // in percentage-change.apply-factor.v1 above (e.g. percent1=14 would
    // otherwise show as "1,1400000000000001").
    const f1 = Math.round((1 + params.percent1 / 100) * 100) / 100;
    const f2 = Math.round((1 + params.percent2 / 100) * 100) / 100;
    const combined = ((100 + params.percent1) * (100 + params.percent2)) / 10000;
    const netPercent = ((100 + params.percent1) * (100 + params.percent2) - 10000) / 100;
    const naiveSum = params.percent1 + params.percent2;
    const misconceptionNote = naiveSum !== netPercent ? ` Bemærk at ${params.percent1} % og ${params.percent2} % IKKE blot kan lægges sammen til ${naiveSum} % — det andet trin beregnes af den nye pris, ikke den oprindelige.` : "";
    return `Gentagne procentvise ændringer ganges sammen som faktorer: F₁ · F₂ = ${formatNumberDa(f1)} · ${formatNumberDa(f2)} = ${formatNumberDa(combined)}. Den samlede ændring er (${formatNumberDa(combined)} − 1) · 100 = ${formatNumberDa(netPercent)} %.${misconceptionNote}`;
  },

  buildHintsDa() {
    return ["Gang de to fremskrivningsfaktorer (1+r) sammen, og træk derefter 1 fra for at finde den samlede ændring. Du må ikke bare lægge de to procenter sammen."];
  },

  // The naive-sum mistake — adding the two step percentages directly
  // instead of compounding the factors. Algebraically impossible to
  // coincide with the correct netPercent given percent1,percent2 != 0
  // (see the derivation in this family's own validateParams comment).
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const naiveSum = params.percent1 + params.percent2;
    if (Math.abs(num - naiveSum) < 1e-9) {
      return `Det ligner, du har lagt de to procenter sammen direkte (${params.percent1} % + ${params.percent2} % = ${naiveSum} %) — men det andet trin regnes af den NYE pris, ikke den oprindelige, så de skal ganges som faktorer, ikke lægges sammen.`;
    }
    return undefined;
  },
};
