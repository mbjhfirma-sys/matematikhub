import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatKr } from "./money-format";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * budget.disposable-income.v1 — HF-MAT-C-24-01 ("Budget og
 * privatøkonomi"). The lesson's own worked example touches percentage
 * change (one fixed cost rising 5%) and a linear model (transport cost
 * as a per-trip rate) in passing, but its OWN primary, distinguishing
 * ability — not covered by any existing family — is the budget
 * arithmetic itself: summing named fixed/variable expense categories
 * and subtracting from income to find rådighedsbeløbet, including the
 * DOWNSTREAM effect on that bottom line when one fixed cost changes by
 * a percentage (genuinely different from `percentage-change.apply-
 * factor.v1`, which only recomputes the single changed line item, never
 * the knock-on effect on a separate total).
 *
 * Category names are fixed (husleje/forsikringer/abonnementer;
 * mad/transport/andre), matching the manuscript's own real budget-line
 * vocabulary — only the amounts vary.
 */

export type BudgetDisposableIncomeParams = {
  template: "afterFixed" | "afterAll" | "percentImpact";
  income: number;
  fixedCosts: [number, number, number]; // husleje, forsikringer, abonnementer
  variableCosts: [number, number, number]; // mad, transport, andre
  percentChange?: number; // only for "percentImpact" — applied to husleje (fixedCosts[0])
};

const FIXED_LABELS = ["husleje", "forsikringer", "abonnementer"] as const;
const VARIABLE_LABELS = ["mad", "transport", "andre variable udgifter"] as const;

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): BudgetDisposableIncomeParams {
  const template = (["afterFixed", "afterAll", "percentImpact"] as const)[randInt(rng, 0, 2)];
  const income = randInt(rng, 16, 40) * 500; // 8.000–20.000 kr.
  const fixedCosts: [number, number, number] = [randInt(rng, 30, 80) * 100, randInt(rng, 2, 8) * 100, randInt(rng, 1, 6) * 100];
  const variableCosts: [number, number, number] = [randInt(rng, 15, 40) * 100, randInt(rng, 4, 15) * 100, randInt(rng, 5, 20) * 100];
  const percentChange = template === "percentImpact" ? randInt(rng, 2, 3) * 5 : undefined; // 10% or 15%, matching the manuscript's own 5%-step style
  return { template, income, fixedCosts, variableCosts, percentChange };
}

function sumFixed(params: BudgetDisposableIncomeParams): number {
  return params.fixedCosts.reduce((s, v) => s + v, 0);
}
function sumVariable(params: BudgetDisposableIncomeParams): number {
  return params.variableCosts.reduce((s, v) => s + v, 0);
}

function validateParams(params: BudgetDisposableIncomeParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.income) || params.income <= 0) issues.push("income must be a positive integer");
  if (params.fixedCosts.some((v) => !Number.isInteger(v) || v <= 0)) issues.push("every fixedCost must be a positive integer");
  if (params.variableCosts.some((v) => !Number.isInteger(v) || v <= 0)) issues.push("every variableCost must be a positive integer");
  const afterFixed = params.income - sumFixed(params);
  if (afterFixed <= 0) issues.push("rådighedsbeløb efter faste udgifter must stay positive — a realistic budget");
  const afterAll = afterFixed - sumVariable(params);
  if (afterAll <= 0) issues.push("rådighedsbeløb efter alle udgifter must stay positive — a realistic budget");
  if (params.template === "percentImpact") {
    if (!params.percentChange || params.percentChange <= 0) issues.push("percentImpact requires a positive percentChange");
    const newHusleje = params.fixedCosts[0] * (1 + (params.percentChange ?? 0) / 100);
    const newAfterAll = params.income - (newHusleje + params.fixedCosts[1] + params.fixedCosts[2]) - sumVariable(params);
    if (newAfterAll <= 0) issues.push("the new rådighedsbeløb after the percentage increase must stay positive");
  }
  return issues;
}

export const budgetDisposableIncomeFamily: ExerciseFamilyDefinition<BudgetDisposableIncomeParams, DecimalField> = {
  familyId: "budget.disposable-income.v1",
  generatorVersion: "budget-disposable-income-v1",
  supportedLessonCodes: ["HF-MAT-C-24-01"],
  requiredConcepts: ["budget-raadighedsbeloeb", "faste-og-variable-udgifter"],
  initialStage: "answer",
  pedagogicalPurpose: ["real_world_application", "independent_practice"],

  generateParams(rng: Rng): BudgetDisposableIncomeParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("budget.disposable-income.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Recomputes via a genuinely different grouping than buildAnswerKey's
  // own running subtraction: sums income minus the grand total of ALL
  // expenses at once (afterAll/percentImpact), or via total-fixed-minus-
  // income in one step (afterFixed), rather than subtracting fixed then
  // variable one at a time.
  referenceCheck(params, answerKey) {
    if (params.template === "afterFixed") {
      const total = params.fixedCosts[0] + params.fixedCosts[1] + params.fixedCosts[2];
      return verifyByRecomputation(answerKey.expected, params.income - total, 0.01, "budget.disposable-income.v1 (afterFixed)");
    }
    if (params.template === "afterAll") {
      const grandTotal = [...params.fixedCosts, ...params.variableCosts].reduce((s, v) => s + v, 0);
      return verifyByRecomputation(answerKey.expected, params.income - grandTotal, 0.01, "budget.disposable-income.v1 (afterAll)");
    }
    const pct = params.percentChange ?? 0;
    const increase = (params.fixedCosts[0] * pct) / 100;
    const oldAfterAll = params.income - [...params.fixedCosts, ...params.variableCosts].reduce((s, v) => s + v, 0);
    const newAfterAll = oldAfterAll - increase;
    return verifyByRecomputation(answerKey.expected, newAfterAll, 0.01, "budget.disposable-income.v1 (percentImpact)");
  },

  buildPromptDa(params) {
    const fixedList = FIXED_LABELS.map((label, i) => `${label} ${formatKr(params.fixedCosts[i])}`).join(", ");
    const variableList = VARIABLE_LABELS.map((label, i) => `${label} ${formatKr(params.variableCosts[i])}`).join(", ");
    if (params.template === "afterFixed") {
      return `Et budget har en månedlig indtægt på ${formatKr(params.income)} De faste udgifter er: ${fixedList} Beregn rådighedsbeløbet efter de faste udgifter.`;
    }
    if (params.template === "afterAll") {
      return `Et budget har en månedlig indtægt på ${formatKr(params.income)} De faste udgifter er: ${fixedList} De variable udgifter er: ${variableList} Beregn rådighedsbeløbet, når alle budgetterede udgifter er trukket fra.`;
    }
    return `Et budget har en månedlig indtægt på ${formatKr(params.income)} De faste udgifter er: ${fixedList} De variable udgifter er: ${variableList} Huslejen stiger med ${params.percentChange} %, mens de øvrige poster er uændrede. Beregn det nye rådighedsbeløb.`;
  },

  buildAnswerKey(params): DecimalField {
    const afterFixed = params.income - sumFixed(params);
    if (params.template === "afterFixed") return { kind: "decimal", expected: afterFixed, decimalPlaces: 0, absoluteTolerance: 0.5 };
    const afterAll = afterFixed - sumVariable(params);
    if (params.template === "afterAll") return { kind: "decimal", expected: afterAll, decimalPlaces: 0, absoluteTolerance: 0.5 };
    const pct = params.percentChange ?? 0;
    const newHusleje = params.fixedCosts[0] * (1 + pct / 100);
    const newFixedTotal = newHusleje + params.fixedCosts[1] + params.fixedCosts[2];
    const newAfterAll = params.income - newFixedTotal - sumVariable(params);
    return { kind: "decimal", expected: Math.round(newAfterAll * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.5 };
  },

  buildExplanationDa(params) {
    const fixedTotal = sumFixed(params);
    const afterFixed = params.income - fixedTotal;
    if (params.template === "afterFixed") {
      return `De faste udgifter lagt sammen: ${params.fixedCosts.join(" + ")} = ${fixedTotal} kr. Rådighedsbeløbet efter faste udgifter er ${formatKr(params.income)} − ${formatKr(fixedTotal)}, altså ${formatKr(afterFixed)} i alt.`;
    }
    const variableTotal = sumVariable(params);
    const afterAll = afterFixed - variableTotal;
    if (params.template === "afterAll") {
      return `Faste udgifter: ${fixedTotal} kr. Variable udgifter: ${params.variableCosts.join(" + ")} = ${variableTotal} kr. Rådighedsbeløbet efter faste udgifter er ${afterFixed} kr. Efter de variable udgifter er der ${afterFixed} − ${variableTotal} = ${formatKr(afterAll)} tilbage.`;
    }
    const pct = params.percentChange ?? 0;
    const factor = 1 + pct / 100;
    const newHusleje = params.fixedCosts[0] * factor;
    const increase = newHusleje - params.fixedCosts[0];
    const newAfterAll = afterAll - increase;
    return `Den oprindelige husleje på ${formatKr(params.fixedCosts[0])} stiger med ${pct} %: ${params.fixedCosts[0]} · ${formatNumberDa(factor)} = ${formatKr(newHusleje)}, en stigning på ${formatKr(increase)} Det oprindelige rådighedsbeløb var ${formatKr(afterAll)}, så det nye rådighedsbeløb bliver ${formatKr(afterAll)} − ${formatKr(increase)}, altså ${formatKr(newAfterAll)} i alt.`;
  },

  buildHintsDa(params) {
    if (params.template === "percentImpact") return ["Beregn først den nye husleje (gammel husleje gange (1 + procent/100)), og find stigningen. Træk stigningen fra det oprindelige rådighedsbeløb."];
    return ["Læg udgiftsposterne sammen, og træk summen fra indtægten."];
  },

  // A plausible, named mistake: when asked for rådighedsbeløb EFTER ALLE
  // udgifter, stopping after only the fixed udgifter (forgetting the
  // variable ones) — a genuinely different, detectable wrong answer, not
  // a generic "wrong" message.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "afterAll") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const afterFixed = params.income - sumFixed(params);
    if (Math.abs(num - afterFixed) < 1) {
      return `Det ligner, du kun har trukket de FASTE udgifter fra (${formatKr(afterFixed)}) og glemt de variable udgifter. Rådighedsbeløbet efter ALLE udgifter skal også have de variable udgifter trukket fra.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "afterFixed", income: 12000, fixedCosts: [5000, 400, 300], variableCosts: [2500, 800, 1000] }, // manuscript: 12000-5700=6300
      { template: "afterAll", income: 12000, fixedCosts: [5000, 400, 300], variableCosts: [2500, 800, 1000] }, // manuscript: 6300-4300=2000
      { template: "percentImpact", income: 12000, fixedCosts: [5000, 400, 300], variableCosts: [2500, 800, 1000], percentChange: 5 }, // manuscript: 2000-250=1750
    ];
  },
};
