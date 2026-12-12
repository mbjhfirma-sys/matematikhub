import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";
import { annuityPayment, remainingBalanceAfterPayments } from "@/lib/math/annuity";

/**
 * annuity.loan-payment.v1 — HF-MAT-C-24-04 ("Annuitetslån"). A
 * genuinely new skill: computing the fixed payment that fully
 * amortizes a loan (ydelse = G·r/(1−(1+r)^−n)), then reading/
 * interpreting an amortisationstabel built from it — the lesson's own
 * stated objective ("fortolke en simpel amortisationstabel"). The
 * "amortizationStep" template states the already-computed ydelse in
 * the prompt (matching the manuscript's own two-stage approach:
 * compute ydelse with a digital tool FIRST, then build the table) so
 * the assessed skill stays narrowly table-interpretation, not a repeat
 * of "computePayment".
 */

export type AnnuityLoanPaymentParams =
  | { template: "computePayment"; G: number; ratePercent: number; n: number }
  | { template: "amortizationStep"; G: number; ratePercent: number; n: number; askPeriod: 1 | 2; askFor: "rente" | "afdrag" | "restgaeldEfter" };

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): AnnuityLoanPaymentParams {
  const G = randInt(rng, 20, 100) * 500; // 10.000–50.000 kr.
  const ratePercent = randInt(rng, 2, 8);
  const n = randInt(rng, 2, 5);
  if (rng() < 0.5) return { template: "computePayment", G, ratePercent, n };
  const askPeriod = (randInt(rng, 1, Math.min(2, n)) as 1 | 2);
  const askFor = (["rente", "afdrag", "restgaeldEfter"] as const)[randInt(rng, 0, 2)];
  return { template: "amortizationStep", G, ratePercent, n, askPeriod, askFor };
}

function validateParams(params: AnnuityLoanPaymentParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.G) || params.G <= 0) issues.push("G must be a positive integer");
  if (!Number.isInteger(params.ratePercent) || params.ratePercent <= 0) issues.push("ratePercent must be a positive integer");
  if (!Number.isInteger(params.n) || params.n < 2) issues.push("n must be an integer of at least 2");
  const rate = params.ratePercent / 100;
  const payment = annuityPayment(params.G, rate, params.n);
  if (!Number.isFinite(payment) || payment <= 0) issues.push("the computed annuity payment must be a positive finite number");
  if (params.template === "amortizationStep") {
    if (params.askPeriod > params.n) issues.push("askPeriod cannot exceed n");
    const restgaeldEfter = remainingBalanceAfterPayments(params.G, rate, payment, params.askPeriod);
    if (restgaeldEfter < -0.01) issues.push("restgaeld should never go meaningfully negative before the loan's own term ends");
  }
  return issues;
}

export const annuityLoanPaymentFamily: ExerciseFamilyDefinition<AnnuityLoanPaymentParams, DecimalField> = {
  familyId: "annuity.loan-payment.v1",
  generatorVersion: "annuity-loan-payment-v1",
  supportedLessonCodes: ["HF-MAT-C-24-04"],
  requiredConcepts: ["annuitetslaan-fast-ydelse", "amortisationstabel"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "independent_practice"],

  generateParams(rng: Rng): AnnuityLoanPaymentParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("annuity.loan-payment.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // "computePayment" is verified via the PRESENT-VALUE identity
  // (does the solved payment actually discount back to G?) — a genuine
  // "plug it back in" check, structurally different from the payment-
  // solving formula itself. "amortizationStep" is verified via the
  // CLOSED-FORM balance formula (direct exponentiation) instead of the
  // period-by-period subtraction loop `buildAnswerKey` uses.
  referenceCheck(params, answerKey) {
    const rate = params.ratePercent / 100;
    const payment = annuityPayment(params.G, rate, params.n);
    if (params.template === "computePayment") {
      const presentValue = payment * ((1 - Math.pow(1 + rate, -params.n)) / rate);
      return verifyByRecomputation(params.G, presentValue, 0.5, "annuity.loan-payment.v1 (computePayment, present-value check)");
    }
    const restgaeldEfter = remainingBalanceAfterPayments(params.G, rate, payment, params.askPeriod);
    if (params.askFor === "restgaeldEfter") {
      return verifyByRecomputation(answerKey.expected, restgaeldEfter, 0.5, "annuity.loan-payment.v1 (restgaeldEfter)");
    }
    const restgaeldBefore = params.askPeriod === 1 ? params.G : remainingBalanceAfterPayments(params.G, rate, payment, 1);
    const rente = restgaeldBefore * rate;
    const value = params.askFor === "rente" ? rente : payment - rente;
    return verifyByRecomputation(answerKey.expected, value, 0.5, `annuity.loan-payment.v1 (${params.askFor})`);
  },

  buildPromptDa(params) {
    if (params.template === "computePayment") {
      return `Et annuitetslån på ${formatKr(params.G)} skal betales tilbage over ${params.n} år med en rente på ${params.ratePercent} % pr. år. Ydelsen betales ved slutningen af hvert år, og der er ingen gebyrer. Beregn den faste årlige ydelse.`;
    }
    const rate = params.ratePercent / 100;
    const payment = annuityPayment(params.G, rate, params.n);
    const ordinal = params.askPeriod === 1 ? "første" : "andet";
    const targetLabel = params.askFor === "rente" ? "renten" : params.askFor === "afdrag" ? "afdraget" : "restgælden efter betalingen";
    return `Et annuitetslån på ${formatKr(params.G)} har en rente på ${params.ratePercent} % pr. år og betales tilbage over ${params.n} år med en fast årlig ydelse på ${formatKr(payment)} Beregn ${targetLabel} for det ${ordinal} år.`;
  },

  buildAnswerKey(params): DecimalField {
    const rate = params.ratePercent / 100;
    const payment = annuityPayment(params.G, rate, params.n);
    if (params.template === "computePayment") return { kind: "decimal", expected: Math.round(payment * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.5 };
    let restgaeld = params.G;
    let rente = 0;
    let afdrag = 0;
    for (let i = 0; i < params.askPeriod; i++) {
      rente = restgaeld * rate;
      afdrag = payment - rente;
      restgaeld -= afdrag;
    }
    const value = params.askFor === "rente" ? rente : params.askFor === "afdrag" ? afdrag : restgaeld;
    return { kind: "decimal", expected: Math.round(value * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.5 };
  },

  buildExplanationDa(params) {
    const rate = params.ratePercent / 100;
    const payment = annuityPayment(params.G, rate, params.n);
    if (params.template === "computePayment") {
      const numerator = params.G * rate;
      const denominator = 1 - Math.pow(1 + rate, -params.n);
      return `Ydelsen y = G·r / (1−(1+r)^−n) = (${formatKr(params.G)} · ${formatNumberDa(rate)}) / (1 − ${formatNumberDa(Math.round((1 + rate) * 10000) / 10000)}^−${params.n}) = ${formatKr(numerator)} / ${formatNumberDa(Math.round(denominator * 10000) / 10000)} ≈ ${formatKr(payment)}`;
    }
    let restgaeld = params.G;
    const lines: string[] = [];
    for (let i = 0; i < params.askPeriod; i++) {
      const rente = restgaeld * rate;
      const afdrag = payment - rente;
      const restgaeldEfter = restgaeld - afdrag;
      lines.push(
        `År ${i + 1}: rente = ${formatKr(restgaeld)} · ${formatNumberDa(rate)} = ${formatKr(rente)}, afdrag = ${formatKr(payment)} − ${formatKr(rente)} = ${formatKr(afdrag)}, restgæld efter = ${formatKr(restgaeld)} − ${formatKr(afdrag)}, altså ${formatKr(restgaeldEfter)}`,
      );
      restgaeld = restgaeldEfter;
    }
    return lines.join(" ");
  },

  buildHintsDa(params) {
    if (params.template === "computePayment") return ["Brug formlen y = G·r / (1−(1+r)^−n). Den negative eksponent betyder, at du tager den omvendte værdi af potensen med positiv eksponent."];
    return ["Renten for et år beregnes af restgælden ved ÅRETS BEGYNDELSE. Afdraget er den faste ydelse minus renten."];
  },

  // A plausible, named mistake: swapping rente and afdrag (e.g. reporting
  // the afdrag when rente was asked for, or vice versa) — a common
  // confusion the manuscript itself warns about ("de tre størrelser skal
  // holdes adskilt").
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "amortizationStep" || params.askFor === "restgaeldEfter") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const rate = params.ratePercent / 100;
    const payment = annuityPayment(params.G, rate, params.n);
    let restgaeld = params.G;
    let rente = 0;
    let afdrag = 0;
    for (let i = 0; i < params.askPeriod; i++) {
      rente = restgaeld * rate;
      afdrag = payment - rente;
      restgaeld -= afdrag;
    }
    const swappedValue = params.askFor === "rente" ? afdrag : rente;
    if (Math.abs(num - swappedValue) < 0.5) {
      return `Det ligner, du har byttet rente og afdrag om. Renten er den del af ydelsen, der går til at BETALE FOR LÅNET; afdraget er den del, der REDUCERER restgælden.`;
    }
    return undefined;
  },

  boundaryParams(): AnnuityLoanPaymentParams[] {
    return [
      { template: "computePayment", G: 10000, ratePercent: 5, n: 3 }, // manuscript: ≈3.672,09
      { template: "amortizationStep", G: 10000, ratePercent: 5, n: 3, askPeriod: 1, askFor: "rente" }, // manuscript: 500
      { template: "amortizationStep", G: 10000, ratePercent: 5, n: 3, askPeriod: 1, askFor: "afdrag" }, // manuscript: ≈3.172,09
      { template: "amortizationStep", G: 10000, ratePercent: 5, n: 3, askPeriod: 1, askFor: "restgaeldEfter" }, // manuscript: ≈6.827,91
      { template: "amortizationStep", G: 10000, ratePercent: 5, n: 3, askPeriod: 2, askFor: "rente" }, // manuscript: ≈341,40
      { template: "amortizationStep", G: 10000, ratePercent: 5, n: 3, askPeriod: 2, askFor: "afdrag" }, // manuscript: ≈3.330,69
      { template: "amortizationStep", G: 10000, ratePercent: 5, n: 3, askPeriod: 2, askFor: "restgaeldEfter" }, // manuscript: ≈3.497,22
    ];
  },
};
