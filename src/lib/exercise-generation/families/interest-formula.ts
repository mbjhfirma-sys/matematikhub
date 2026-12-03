import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";
import { verifyByRecomputation, verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * Five HF-MAT-C-08 families sharing this file, all built directly around
 * the kapitalfremskrivningsformel K = K₀(1+r)ⁿ — forward application
 * (§08-03), the single-step "roll forward one more termin" mechanic that
 * the formula's own derivation rests on (§08-04), and the three inverse
 * problems: find K₀ (§08-05), find r (§08-06), find n (§08-07).
 *
 * Unlike the chapter-07 families, several of these generate the ASKED-FOR
 * quantity as a clean integer first and only ever COMPUTE the displayed
 * counterpart (via `Math.pow`, full double precision, rounded only for
 * on-screen display) — so the graded answer is never recovered through a
 * chain of roundings, even though the displayed numbers are.
 */

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// interest-formula.capital-growth.v1 — HF-MAT-C-08-03
// ---------------------------------------------------------------------------

type CapitalGrowthTarget = "final_capital" | "interest_gained";

export type InterestCapitalGrowthParams = { K0: number; percent: number; n: number; target: CapitalGrowthTarget };

function buildCapitalGrowthCandidate(rng: Rng): InterestCapitalGrowthParams {
  const K0 = randInt(rng, 5, 50) * 100;
  const percent = randInt(rng, 1, 15);
  const n = randInt(rng, 2, 6);
  const target: CapitalGrowthTarget = rng() < 0.5 ? "final_capital" : "interest_gained";
  return { K0, percent, n, target };
}

function validateCapitalGrowthParams(params: InterestCapitalGrowthParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.K0) || params.K0 <= 0) issues.push("K0 must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0) issues.push("percent must be a positive integer");
  if (!Number.isInteger(params.n) || params.n < 1) issues.push("n must be a positive integer");
  if (params.target !== "final_capital" && params.target !== "interest_gained") issues.push("invalid target");
  return issues;
}

function roundToOere(value: number): number {
  return Math.round(value * 100) / 100;
}

export const interestCapitalGrowthFamily: ExerciseFamilyDefinition<InterestCapitalGrowthParams, DecimalField> = {
  familyId: "interest-formula.capital-growth.v1",
  generatorVersion: "interest-formula-capital-growth-v1",
  supportedLessonCodes: ["HF-MAT-C-08-03"],
  requiredConcepts: ["kapitalfremskrivningsformel"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestCapitalGrowthParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCapitalGrowthCandidate(rng);
      if (validateCapitalGrowthParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-formula.capital-growth.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateCapitalGrowthParams,

  buildPromptDa(params) {
    const question = params.target === "final_capital" ? "slutkapitalen" : "den samlede rentegevinst (hvor meget kapitalen er vokset, ikke den samlede saldo)";
    return `Du sætter ${formatKr(params.K0)} i banken til en rente på ${params.percent} % pr. år. Hvor stor er ${question} efter ${params.n} år?`;
  },

  buildAnswerKey(params): DecimalField {
    const final = roundToOere(params.K0 * Math.pow(1 + params.percent / 100, params.n));
    const expected = params.target === "final_capital" ? final : roundToOere(final - params.K0);
    return { kind: "decimal", expected, decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    // Displayed rounded — `1 + params.percent/100` is not always exactly
    // representable in binary floating point (e.g. percent=14 produced
    // "1,1400000000000001" before this fix); the UNROUNDED factor is
    // still used for the actual Math.pow computation just below.
    const displayFactor = Math.round((1 + params.percent / 100) * 100) / 100;
    const final = roundToOere(params.K0 * Math.pow(1 + params.percent / 100, params.n));
    const gained = roundToOere(final - params.K0);
    const base = `K = K₀ · (1+r)ⁿ = ${params.K0} · ${formatNumberDa(displayFactor)}^${params.n} = ${formatKr(final)}`;
    if (params.target === "final_capital") return base;
    return `${base} Rentegevinsten er slutkapitalen minus startkapitalen: ${formatKr(final)} − ${formatKr(params.K0)} = ${formatKr(gained)}`;
  },

  buildHintsDa(params) {
    return [`Brug kapitalfremskrivningsformlen K = K₀ · (1+r)ⁿ med K₀ = ${params.K0}, r = ${formatNumberDa(Math.round(params.percent) / 100)} og n = ${params.n}.`];
  },

  // Independent of buildAnswerKey's own Math.pow-based computation:
  // recomputes the SAME compound-growth value via logarithms/exponentials
  // (K0 * e^(n * ln(1+r))) instead of repeated multiplication — a
  // genuinely different numerical route through a different standard-
  // library code path, catching e.g. a wrong exponent/base mix-up that
  // Math.pow itself wouldn't reveal just by being re-called the same way.
  referenceCheck(params, answerKey) {
    const factor = 1 + params.percent / 100;
    const finalViaLog = params.K0 * Math.exp(params.n * Math.log(factor));
    const expectedViaLog = params.target === "final_capital" ? finalViaLog : finalViaLog - params.K0;
    return verifyByRecomputation(answerKey.expected, roundToOere(expectedViaLog), 0.01, "interest-formula.capital-growth.v1");
  },

  // The chapter's own central misconception: simpel rente (K0·r·n, linear
  // growth) instead of rentes rente (K0·(1+r)^n, compounding). For n=1 the
  // two formulas are algebraically identical, so there's nothing to
  // distinguish — the hook only fires for n >= 2.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.n < 2) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const r = params.percent / 100;
    const simpleGained = roundToOere(params.K0 * r * params.n);
    const simpleFinal = roundToOere(params.K0 + simpleGained);
    const simpleValue = params.target === "final_capital" ? simpleFinal : simpleGained;
    if (Math.abs(num - simpleValue) < 1e-9) {
      return `Det ligner, du har brugt SIMPEL rente (samme beløb lagt til hver gang: K₀ · r · n) i stedet for RENTES RENTE, hvor renten også beregnes af de tidligere tilskrevne renter: K = K₀ · (1+r)ⁿ.`;
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// interest-formula.one-step-rollforward.v1 — HF-MAT-C-08-04
// ---------------------------------------------------------------------------

export type InterestRollforwardParams = { currentCapital: number; percent: number; stepLabel: number };

function buildRollforwardCandidate(rng: Rng): InterestRollforwardParams {
  const currentCapital = randInt(rng, 5, 500) * 10;
  const percent = randInt(rng, 1, 15);
  const stepLabel = randInt(rng, 1, 5);
  return { currentCapital, percent, stepLabel };
}

function validateRollforwardParams(params: InterestRollforwardParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.currentCapital) || params.currentCapital <= 0) issues.push("currentCapital must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0) issues.push("percent must be a positive integer");
  if (!Number.isInteger(params.stepLabel) || params.stepLabel < 1) issues.push("stepLabel must be a positive integer");
  return issues;
}

export const interestRollforwardFamily: ExerciseFamilyDefinition<InterestRollforwardParams, DecimalField> = {
  familyId: "interest-formula.one-step-rollforward.v1",
  generatorVersion: "interest-formula-one-step-rollforward-v1",
  supportedLessonCodes: ["HF-MAT-C-08-04"],
  requiredConcepts: ["gentagen-multiplikation-med-fremskrivningsfaktor"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestRollforwardParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildRollforwardCandidate(rng);
      if (validateRollforwardParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-formula.one-step-rollforward.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateRollforwardParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.currentCapital}*(100+${params.percent}))/100`, answerKey.expected, 1e-6);
  },

  buildPromptDa(params) {
    return `Kapitalen på en opsparingskonto er lige blevet til ${formatKr(params.currentCapital)} efter termin ${params.stepLabel}. Renten er ${params.percent} % pr. termin. Hvor stor er kapitalen efter den NÆSTE rentetilskrivning (termin ${params.stepLabel + 1})?`;
  },

  buildAnswerKey(params): DecimalField {
    const expected = (params.currentCapital * (100 + params.percent)) / 100;
    return { kind: "decimal", expected, decimalPlaces: 2, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    // Rounded before display — see interest-formula.capital-growth.v1's
    // identical fix above for why (1 + params.percent/100) isn't always
    // exactly representable in binary floating point.
    const factor = Math.round((1 + params.percent / 100) * 100) / 100;
    const expected = (params.currentCapital * (100 + params.percent)) / 100;
    return `Hver rentetilskrivning ganger kapitalen med den samme faktor (1+r) = ${formatNumberDa(factor)}, uanset hvilken termin vi er ved: ${formatKr(params.currentCapital)} · ${formatNumberDa(factor)} = ${formatKr(expected)} Det er netop fordi hvert trin ganger med den SAMME faktor, at man efter n terminer kan skrive det samlede resultat som K₀·(1+r)ⁿ i stedet for at gange trin for trin.`;
  },

  buildHintsDa(params) {
    return [`Gang den nuværende kapital med fremskrivningsfaktoren (1+r) = ${formatNumberDa(Math.round((1 + params.percent / 100) * 100) / 100)} én gang mere.`];
  },
};

// ---------------------------------------------------------------------------
// interest-formula.find-starting-capital.v1 — HF-MAT-C-08-05
// ---------------------------------------------------------------------------

export type InterestFindStartingCapitalParams = { K0: number; percent: number; n: number };

function buildFindStartingCapitalCandidate(rng: Rng): InterestFindStartingCapitalParams {
  const K0 = randInt(rng, 2, 50) * 100;
  const percent = randInt(rng, 1, 15);
  const n = randInt(rng, 2, 5);
  return { K0, percent, n };
}

function validateFindStartingCapitalParams(params: InterestFindStartingCapitalParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.K0) || params.K0 <= 0) issues.push("K0 must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0) issues.push("percent must be a positive integer");
  if (!Number.isInteger(params.n) || params.n < 1) issues.push("n must be a positive integer");
  return issues;
}

export const interestFindStartingCapitalFamily: ExerciseFamilyDefinition<InterestFindStartingCapitalParams, DecimalField> = {
  familyId: "interest-formula.find-starting-capital.v1",
  generatorVersion: "interest-formula-find-starting-capital-v1",
  supportedLessonCodes: ["HF-MAT-C-08-05"],
  requiredConcepts: ["K0-K-over-faktor-oploeftet-i-n"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestFindStartingCapitalParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildFindStartingCapitalCandidate(rng);
      if (validateFindStartingCapitalParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-formula.find-starting-capital.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateFindStartingCapitalParams,

  // Same round-trip discipline as interest-formula.find-rate.v1 below:
  // recovers K0 from the STUDENT-VISIBLE, øre-rounded K (via logarithms,
  // not Math.pow's inverse) rather than trusting the generator's own
  // exact K0 never drifted from what's actually displayed.
  referenceCheck(params, answerKey) {
    const K = roundToOere(params.K0 * Math.pow(1 + params.percent / 100, params.n));
    const factor = 1 + params.percent / 100;
    const recoveredK0 = Math.exp(Math.log(K) - params.n * Math.log(factor));
    return verifyByRecomputation(answerKey.expected, recoveredK0, 0.5, "interest-formula.find-starting-capital (recovered from displayed rounded K via log/exp)");
  },

  buildPromptDa(params) {
    const K = roundToOere(params.K0 * Math.pow(1 + params.percent / 100, params.n));
    return `En opsparing med en rente på ${params.percent} % pr. år er efter ${params.n} år blevet til ${formatKr(K)} Hvad var startkapitalen?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.K0, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const factor = Math.pow(1 + params.percent / 100, params.n);
    const K = roundToOere(params.K0 * factor);
    return `Startkapitalen findes ved at dividere slutkapitalen med fremskrivningsfaktoren opløftet i n: K₀ = K/(1+r)ⁿ = ${formatKr(K)}/${factor.toFixed(6).replace(".", ",")} = ${formatKr(params.K0)} Du skal dividere med HELE produktet (1+r)ⁿ, ikke blot trække n gange renten fra.`;
  },

  buildHintsDa(params) {
    return [`Divider slutkapitalen med (1 + ${formatNumberDa(params.percent / 100)})^${params.n} — ikke med n gange renten.`];
  },

  // Divided by (1 + r·n) — the simpel-rente denominator — instead of
  // (1+r)^n. Identical to the correct formula when n=1, so only checked
  // for n >= 2.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.n < 2) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const K = roundToOere(params.K0 * Math.pow(1 + params.percent / 100, params.n));
    const simpleStartingCapital = K / (1 + (params.percent / 100) * params.n);
    if (Math.abs(num - simpleStartingCapital) < 1e-9) {
      return `Det ligner, du har divideret med (1 + r·n) — simpel rente — i stedet for (1+r)ⁿ. Startkapitalen skal findes med K₀ = K/(1+r)ⁿ.`;
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// interest-formula.find-rate.v1 — HF-MAT-C-08-06
// ---------------------------------------------------------------------------

type FindRateAnswerUnit = "rate" | "percent";

export type InterestFindRateParams = { K0: number; percentSigned: number; n: number; answerUnit: FindRateAnswerUnit };

function buildFindRateCandidate(rng: Rng): InterestFindRateParams {
  const K0 = randInt(rng, 2, 50) * 100;
  let percentSigned = randInt(rng, -30, 30);
  if (percentSigned === 0) percentSigned = 10;
  const n = randInt(rng, 2, 4);
  const answerUnit: FindRateAnswerUnit = rng() < 0.5 ? "rate" : "percent";
  return { K0, percentSigned, n, answerUnit };
}

function validateFindRateParams(params: InterestFindRateParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.K0) || params.K0 <= 0) issues.push("K0 must be a positive integer");
  if (!Number.isInteger(params.percentSigned) || params.percentSigned === 0 || params.percentSigned <= -100) issues.push("percentSigned must be a non-zero integer greater than -100");
  if (!Number.isInteger(params.n) || params.n < 1) issues.push("n must be a positive integer");
  return issues;
}

export const interestFindRateFamily: ExerciseFamilyDefinition<InterestFindRateParams, DecimalField> = {
  familyId: "interest-formula.find-rate.v1",
  generatorVersion: "interest-formula-find-rate-v1",
  supportedLessonCodes: ["HF-MAT-C-08-06"],
  requiredConcepts: ["rente-via-n-te-rod"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestFindRateParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildFindRateCandidate(rng);
      if (validateFindRateParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-formula.find-rate.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateFindRateParams,

  buildPromptDa(params) {
    const K = roundToOere(params.K0 * Math.pow(1 + params.percentSigned / 100, params.n));
    const question = params.answerUnit === "rate" ? "renten r (som decimaltal, husk fortegn ved et fald)" : "renten i procent pr. termin (husk fortegn ved et fald)";
    return `En kapital på ${formatKr(params.K0)} er efter ${params.n} terminer med samme rente hver gang blevet til ${formatKr(K)} Find ${question}.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.answerUnit === "rate") {
      return { kind: "decimal", expected: params.percentSigned / 100, decimalPlaces: 2, absoluteTolerance: 0 };
    }
    return { kind: "decimal", expected: params.percentSigned, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const K = roundToOere(params.K0 * Math.pow(1 + params.percentSigned / 100, params.n));
    const factor = 1 + params.percentSigned / 100;
    return `Divider slutkapital med startkapital: ${formatNumberDa(K)}/${params.K0} = ${(K / params.K0).toFixed(6).replace(".", ",")}. Det er den samlede faktor over ${params.n} terminer. Tag den ${params.n}. rod for at finde faktoren for ÉN termin: ${factor.toFixed(6).replace(".", ",")}. Træk 1 fra og gang med 100: r = ${factor - 1 >= 0 ? "+" : ""}${((factor - 1) * 100).toFixed(2).replace(".", ",")} %. Du skal IKKE blot dividere den samlede ændring med ${params.n} — den anden termins ændring beregnes af et andet (allerede ændret) beløb end den første.`;
  },

  buildHintsDa(params) {
    return [`Tag den ${params.n}.-rod af forholdet mellem slutkapital og startkapital for at finde fremskrivningsfaktoren for ÉN termin, og træk derefter 1 fra.`];
  },

  // The real risk this check targets: buildAnswerKey returns the EXACT
  // rate that generated the problem, but the student only ever sees the
  // ØRE-ROUNDED final capital K in buildPromptDa. If recovering r by
  // taking the n'th root of (the rounded K / K0) drifts from the exact
  // original rate by more than the grading tolerance, a student who
  // computes correctly FROM WHAT THEY SEE could be marked wrong —
  // exactly the "required mathematical precision is not respected" class
  // of bug the subscription-based QA directive names explicitly. This is
  // a genuine round-trip check (forward formula → the student-visible
  // rounded value → inverse formula), not a restatement of the generator.
  referenceCheck(params, answerKey) {
    const K = roundToOere(params.K0 * Math.pow(1 + params.percentSigned / 100, params.n));
    const recoveredRate = Math.pow(K / params.K0, 1 / params.n) - 1;
    const expectedValue = params.answerUnit === "rate" ? recoveredRate : recoveredRate * 100;
    // Matches the generic decimal grader's own tolerance for this
    // answer's decimalPlaces (2 either way) — the real question this
    // check asks is "would the GRADER accept the value recovered from
    // what the student actually sees," not an arbitrarily tighter bound.
    const tolerance = params.answerUnit === "rate" ? 0.005 : 0.5;
    return verifyByRecomputation(answerKey.expected, expectedValue, tolerance, "interest-formula.find-rate.v1 (recovered from the displayed rounded capital)");
  },

  // Divided the total growth evenly across n terminer (simpel rente) —
  // r = (K/K0 - 1)/n — instead of taking the n-th root. Identical to the
  // correct rate when n=1, so only checked for n >= 2.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.n < 2) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const K = roundToOere(params.K0 * Math.pow(1 + params.percentSigned / 100, params.n));
    const simpleRate = (K / params.K0 - 1) / params.n;
    const simpleValue = params.answerUnit === "rate" ? simpleRate : simpleRate * 100;
    if (Math.abs(num - simpleValue) < 1e-9) {
      return "Det ligner, du har delt den samlede ændring jævnt ud over terminerne (simpel rente) i stedet for at tage n'te roden af forholdet mellem slutkapital og startkapital.";
    }
    return undefined;
  },
};

// ---------------------------------------------------------------------------
// interest-formula.find-periods.v1 — HF-MAT-C-08-07
// ---------------------------------------------------------------------------

export type InterestFindPeriodsParams = { K0: number; percent: number; threshold: number; targetN: number };

function amountAfter(K0: number, percent: number, n: number): number {
  return K0 * Math.pow(1 + percent / 100, n);
}

function smallestNAtLeast(K0: number, percent: number, threshold: number): number {
  let n = 0;
  let amount = K0;
  while (amount < threshold && n < 100) {
    n++;
    amount = amountAfter(K0, percent, n);
  }
  return n;
}

function buildFindPeriodsCandidate(rng: Rng): InterestFindPeriodsParams {
  const K0 = randInt(rng, 5, 50) * 100;
  const percent = randInt(rng, 3, 15);
  const targetN = randInt(rng, 2, 5);
  const prevAmount = amountAfter(K0, percent, targetN - 1);
  const threshold = Math.floor(prevAmount) + 1;
  return { K0, percent, threshold, targetN };
}

function validateFindPeriodsParams(params: InterestFindPeriodsParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.K0) || params.K0 <= 0) issues.push("K0 must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0) issues.push("percent must be a positive integer");
  if (!Number.isInteger(params.threshold) || params.threshold <= params.K0) issues.push("threshold must be a whole number greater than K0");
  const prevAmount = amountAfter(params.K0, params.percent, params.targetN - 1);
  const targetAmount = amountAfter(params.K0, params.percent, params.targetN);
  if (params.threshold - prevAmount < 0.5) issues.push("threshold must be comfortably above the previous term's amount");
  if (targetAmount - params.threshold < 0.5) issues.push("threshold must be comfortably below the target term's amount");
  const computedN = smallestNAtLeast(params.K0, params.percent, params.threshold);
  if (computedN !== params.targetN) issues.push("targetN must be the true smallest n satisfying the threshold");
  return issues;
}

export const interestFindPeriodsFamily: ExerciseFamilyDefinition<InterestFindPeriodsParams, DecimalField> = {
  familyId: "interest-formula.find-periods.v1",
  generatorVersion: "interest-formula-find-periods-v1",
  supportedLessonCodes: ["HF-MAT-C-08-07"],
  requiredConcepts: ["loes-for-n-digitalt-eller-logaritme"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): InterestFindPeriodsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildFindPeriodsCandidate(rng);
      if (validateFindPeriodsParams(candidate).length === 0) return candidate;
    }
    throw new Error("interest-formula.find-periods.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateFindPeriodsParams,

  // Re-derives the boundary condition directly (prevAmount below the
  // threshold, targetAmount at or above it) instead of calling the
  // generator's own `smallestNAtLeast` search loop.
  referenceCheck(params, answerKey) {
    const prevAmount = params.K0 * Math.pow(1 + params.percent / 100, params.targetN - 1);
    const targetAmount = params.K0 * Math.pow(1 + params.percent / 100, params.targetN);
    if (prevAmount >= params.threshold) {
      return { ok: false, detail: `amount after ${params.targetN - 1} periods (${prevAmount}) already reaches threshold ${params.threshold} — targetN is not the smallest n` };
    }
    if (targetAmount < params.threshold) {
      return { ok: false, detail: `amount after ${params.targetN} periods (${targetAmount}) does not yet reach threshold ${params.threshold}` };
    }
    return verifyByRecomputation(answerKey.expected, params.targetN, 0, "interest-formula.find-periods boundary check");
  },

  buildPromptDa(params) {
    return `Du sætter ${formatKr(params.K0)} i banken til en rente på ${params.percent} % pr. år, som bliver stående på kontoen. Renten tilskrives kun én gang om året. Hvor mange hele år skal der gå, før kapitalen er mindst ${formatKr(params.threshold)}?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.targetN, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const prevAmount = roundToOere(amountAfter(params.K0, params.percent, params.targetN - 1));
    const targetAmount = roundToOere(amountAfter(params.K0, params.percent, params.targetN));
    const approxN = Math.log(params.threshold / params.K0) / Math.log(1 + params.percent / 100);
    return `En digital eller logaritmisk løsning af ligningen giver et ca.-resultat på n ≈ ${approxN.toFixed(2).replace(".", ",")}. Men renten tilskrives kun ved hele år, så vi undersøger de faktiske hele år: efter ${params.targetN - 1} år er der ${formatKr(prevAmount)} (ikke nok), og efter ${params.targetN} år er der ${formatKr(targetAmount)} (nok). Derfor skal der gå ${params.targetN} hele år.`;
  },

  buildHintsDa() {
    return ["Løs ligningen digitalt eller med logaritmer for et ca.-resultat for n, og undersøg derefter de hele antal år omkring dette resultat for at finde det FØRSTE hele antal år, der opfylder betingelsen."];
  },
};
