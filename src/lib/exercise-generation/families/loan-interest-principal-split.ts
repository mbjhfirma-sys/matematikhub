import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";
import { remainingBalanceAfterPayments } from "@/lib/math/annuity";

/**
 * loan.interest-principal-split.v1 — HF-MAT-C-24-02 ("Lån, renter og
 * afdrag"). A genuinely new skill: splitting a fixed payment (ydelsen)
 * into rente (computed on the CURRENT restgæld) and afdrag (the rest),
 * then rolling the restgæld forward — for period 1 and period 2, so the
 * lesson's own central point (rente falls, afdrag grows, as restgæld
 * falls) is actually exercised across two periods, not just one. No
 * existing family covers this: chapter 8's interest families are pure
 * compound GROWTH with no recurring payment subtracted.
 */

export type LoanInterestPrincipalSplitParams = {
  startRestgaeld: number;
  ratePercent: number;
  ydelse: number;
  askPeriod: 1 | 2;
  askFor: "rente" | "afdrag" | "restgaeldEfter";
};

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): LoanInterestPrincipalSplitParams {
  const startRestgaeld = randInt(rng, 8, 40) * 500; // 4.000–20.000 kr.
  const ratePercent = randInt(rng, 1, 3);
  const rente1 = (startRestgaeld * ratePercent) / 100;
  const ydelse = Math.round(rente1 + randInt(rng, 5, 30) * 10); // afdrag1 kept comfortably positive (50–300 kr.)
  const askPeriod = (randInt(rng, 1, 2) as 1 | 2);
  const askFor = (["rente", "afdrag", "restgaeldEfter"] as const)[randInt(rng, 0, 2)];
  return { startRestgaeld, ratePercent, ydelse, askPeriod, askFor };
}

/** Walks the loan forward period by period, returning each period's own
 * {renteBefore, rente, afdrag, restgaeldEfter}. */
function simulate(params: LoanInterestPrincipalSplitParams, periods: number) {
  const rate = params.ratePercent / 100;
  const rows: { restgaeldBefore: number; rente: number; afdrag: number; restgaeldEfter: number }[] = [];
  let restgaeld = params.startRestgaeld;
  for (let i = 0; i < periods; i++) {
    const rente = restgaeld * rate;
    const afdrag = params.ydelse - rente;
    const restgaeldEfter = restgaeld - afdrag;
    rows.push({ restgaeldBefore: restgaeld, rente, afdrag, restgaeldEfter });
    restgaeld = restgaeldEfter;
  }
  return rows;
}

function validateParams(params: LoanInterestPrincipalSplitParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.startRestgaeld) || params.startRestgaeld <= 0) issues.push("startRestgaeld must be a positive integer");
  if (!Number.isInteger(params.ratePercent) || params.ratePercent <= 0) issues.push("ratePercent must be a positive integer");
  if (!Number.isInteger(params.ydelse) || params.ydelse <= 0) issues.push("ydelse must be a positive integer");
  const rows = simulate(params, 2);
  if (rows.some((r) => r.afdrag <= 0)) issues.push("afdrag must stay positive in both periods — ydelsen must exceed the rente");
  if (rows.some((r) => r.restgaeldEfter <= 0)) issues.push("restgaeld must stay positive in both periods — this family does not model loan payoff");
  return issues;
}

export const loanInterestPrincipalSplitFamily: ExerciseFamilyDefinition<LoanInterestPrincipalSplitParams, DecimalField> = {
  familyId: "loan.interest-principal-split.v1",
  generatorVersion: "loan-interest-principal-split-v1",
  supportedLessonCodes: ["HF-MAT-C-24-02"],
  requiredConcepts: ["rente-afdrag-ydelse-restgaeld", "rente-beregnes-af-restgaeld"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "independent_practice"],

  generateParams(rng: Rng): LoanInterestPrincipalSplitParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("loan.interest-principal-split.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Recomputes restgaeldEfter via the CLOSED-FORM annuity-balance formula
  // (direct exponentiation) instead of the period-by-period subtraction
  // loop `simulate`/buildAnswerKey use — a genuinely different code path.
  // For rente/afdrag, the restgæld BEFORE the asked period is likewise
  // derived from the closed form (0 extra periods for period 1).
  referenceCheck(params, answerKey) {
    const rate = params.ratePercent / 100;
    const restgaeldEfter = remainingBalanceAfterPayments(params.startRestgaeld, rate, params.ydelse, params.askPeriod);
    if (params.askFor === "restgaeldEfter") {
      return verifyByRecomputation(answerKey.expected, restgaeldEfter, 0.01, "loan.interest-principal-split.v1 (restgaeldEfter)");
    }
    const restgaeldBefore = params.askPeriod === 1 ? params.startRestgaeld : remainingBalanceAfterPayments(params.startRestgaeld, rate, params.ydelse, 1);
    const rente = restgaeldBefore * rate;
    const value = params.askFor === "rente" ? rente : params.ydelse - rente;
    return verifyByRecomputation(answerKey.expected, value, 0.01, `loan.interest-principal-split.v1 (${params.askFor})`);
  },

  buildPromptDa(params) {
    const ordinal = params.askPeriod === 1 ? "første" : "anden";
    const targetLabel = params.askFor === "rente" ? "renten" : params.askFor === "afdrag" ? "afdraget" : "restgælden efter betalingen";
    return `Et lån har en restgæld på ${formatKr(params.startRestgaeld)} ved begyndelsen af en måned. Den månedlige rente er ${params.ratePercent} %, og der betales en fast ydelse på ${formatKr(params.ydelse)} hver måned, uden gebyrer. Beregn ${targetLabel} for den ${ordinal} måned.`;
  },

  buildAnswerKey(params): DecimalField {
    const rows = simulate(params, params.askPeriod);
    const row = rows[params.askPeriod - 1];
    const value = params.askFor === "rente" ? row.rente : params.askFor === "afdrag" ? row.afdrag : row.restgaeldEfter;
    return { kind: "decimal", expected: Math.round(value * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.5 };
  },

  buildExplanationDa(params) {
    const rows = simulate(params, params.askPeriod);
    const lines = rows.map(
      (row, i) =>
        `Måned ${i + 1}: rente = ${formatKr(row.restgaeldBefore)} · ${formatNumberDa(params.ratePercent / 100)} = ${formatKr(row.rente)}, afdrag = ${formatKr(params.ydelse)} − ${formatKr(row.rente)} = ${formatKr(row.afdrag)}, ny restgæld = ${formatKr(row.restgaeldBefore)} − ${formatKr(row.afdrag)}, altså ${formatKr(row.restgaeldEfter)}`,
    );
    return lines.join(" ");
  },

  buildHintsDa() {
    return ["Renten beregnes af restgælden FØR betalingen, ikke af det oprindelige lånebeløb. Afdraget er ydelsen minus renten."];
  },

  // A plausible, named mistake for period 2: computing rente off the
  // ORIGINAL loan amount (startRestgaeld) instead of the restgæld that's
  // actually left after period 1 — the exact error the manuscript's own
  // "læg mærke til at rentebeløbet falder" point warns against.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.askPeriod !== 2) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const rate = params.ratePercent / 100;
    const renteOnOriginal = params.startRestgaeld * rate;
    const afdragOnOriginal = params.ydelse - renteOnOriginal;
    const wrongValue = params.askFor === "rente" ? renteOnOriginal : params.askFor === "afdrag" ? afdragOnOriginal : params.startRestgaeld - afdragOnOriginal;
    if (Math.abs(num - wrongValue) < 1) {
      return `Det ligner, du har beregnet renten af den OPRINDELIGE restgæld (${formatKr(params.startRestgaeld)}) igen, i stedet for restgælden, der er tilbage EFTER første måneds betaling. Renten for anden måned skal beregnes af restgælden ved anden måneds begyndelse.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { startRestgaeld: 10000, ratePercent: 1, ydelse: 1100, askPeriod: 1, askFor: "rente" }, // manuscript: 100
      { startRestgaeld: 10000, ratePercent: 1, ydelse: 1100, askPeriod: 1, askFor: "afdrag" }, // manuscript: 1000
      { startRestgaeld: 10000, ratePercent: 1, ydelse: 1100, askPeriod: 1, askFor: "restgaeldEfter" }, // manuscript: 9000
      { startRestgaeld: 10000, ratePercent: 1, ydelse: 1100, askPeriod: 2, askFor: "rente" }, // manuscript: 90
      { startRestgaeld: 10000, ratePercent: 1, ydelse: 1100, askPeriod: 2, askFor: "afdrag" }, // manuscript: 1010
      { startRestgaeld: 10000, ratePercent: 1, ydelse: 1100, askPeriod: 2, askFor: "restgaeldEfter" }, // manuscript: 7990
    ];
  },
};
