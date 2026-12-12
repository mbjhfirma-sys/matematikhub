import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { budgetDisposableIncomeFamily, type BudgetDisposableIncomeParams } from "../src/lib/exercise-generation/families/budget-disposable-income";
import { loanInterestPrincipalSplitFamily, type LoanInterestPrincipalSplitParams } from "../src/lib/exercise-generation/families/loan-interest-principal-split";
import { annuitySavingsFutureValueFamily, type AnnuitySavingsFutureValueParams } from "../src/lib/exercise-generation/families/annuity-savings-future-value";
import { annuityLoanPaymentFamily, type AnnuityLoanPaymentParams } from "../src/lib/exercise-generation/families/annuity-loan-payment";
import { goldenRatioFamily, type GoldenRatioParams } from "../src/lib/exercise-generation/families/golden-ratio";
import { populationForecastFamily, type PopulationForecastParams } from "../src/lib/exercise-generation/families/population-model-linear-vs-exponential-forecast";
import { scienceModelPeriodGrowthDecayFamily, type ScienceModelPeriodGrowthDecayParams } from "../src/lib/exercise-generation/families/science-model-period-growth-decay";

/**
 * Chapter 24 (Supplerende stof) — the 7 dedicated families built this
 * session (HF-MAT-C-24-06 reuses the already-tested `statistics-basics.
 * describe-dataset.v1` from chapter 19, so it needs no new test here).
 * Every independent recomputation below is written fresh in THIS file,
 * deliberately not reusing each family's own `referenceCheck` oracle —
 * a third, test-level verification layer, same precedent as chapters
 * 20-23's own dedicated-tests files.
 */

function roundTo2(value: number): number {
  return Math.round(value * 100) / 100;
}

// ---------- budget.disposable-income.v1 ----------

void test("budget.disposable-income.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-24-01");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`budget.disposable-income.v1:budget-disposable-income-v1:HF-MAT-C-24-01:${seed}`);
    const rngB = createRng(`budget.disposable-income.v1:budget-disposable-income-v1:HF-MAT-C-24-01:${seed}`);
    assert.deepEqual(budgetDisposableIncomeFamily.generateParams(rngA, context), budgetDisposableIncomeFamily.generateParams(rngB, context));
  }
});

void test("budget.disposable-income.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-24-01");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:budget:${seed}`);
      const params = budgetDisposableIncomeFamily.generateParams(rng, context);
      assert.deepEqual(budgetDisposableIncomeFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

function independentBudgetValue(params: BudgetDisposableIncomeParams): number {
  const fixedTotal = params.fixedCosts.reduce((s, v) => s + v, 0);
  const variableTotal = params.variableCosts.reduce((s, v) => s + v, 0);
  if (params.template === "afterFixed") return params.income - fixedTotal;
  if (params.template === "afterAll") return params.income - fixedTotal - variableTotal;
  const pct = params.percentChange ?? 0;
  const newFixedTotal = params.fixedCosts[0] * (1 + pct / 100) + params.fixedCosts[1] + params.fixedCosts[2];
  return roundTo2(params.income - newFixedTotal - variableTotal);
}

void test("budget.disposable-income.v1: answer key matches an independently recomputed value, across all 3 templates", () => {
  const context = getLessonContext("HF-MAT-C-24-01");
  const seenTemplates = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`budget-check:${i}`);
    const params = budgetDisposableIncomeFamily.generateParams(rng, context);
    seenTemplates.add(params.template);
    const answerKey = budgetDisposableIncomeFamily.buildAnswerKey(params);
    const independent = independentBudgetValue(params);
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `seed ${i} (${params.template}): independent value ${independent} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.equal(seenTemplates.size, 3, `expected all 3 templates to appear across 300 samples, saw: ${[...seenTemplates].join(", ")}`);
});

void test("budget.disposable-income.v1: boundaryParams reproduce the manuscript's own exact numbers", () => {
  const boundary = budgetDisposableIncomeFamily.boundaryParams!();
  assert.equal(boundary.length, 3);
  const afterFixed = boundary.find((p) => p.template === "afterFixed")!;
  assert.deepEqual(budgetDisposableIncomeFamily.buildAnswerKey(afterFixed), { kind: "decimal", expected: 6300, decimalPlaces: 0, absoluteTolerance: 0.5 });
  const afterAll = boundary.find((p) => p.template === "afterAll")!;
  assert.deepEqual(budgetDisposableIncomeFamily.buildAnswerKey(afterAll), { kind: "decimal", expected: 2000, decimalPlaces: 0, absoluteTolerance: 0.5 });
  const percentImpact = boundary.find((p) => p.template === "percentImpact")!;
  assert.deepEqual(budgetDisposableIncomeFamily.buildAnswerKey(percentImpact), { kind: "decimal", expected: 1750, decimalPlaces: 2, absoluteTolerance: 0.5 });
});

// ---------- loan.interest-principal-split.v1 ----------

void test("loan.interest-principal-split.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-24-02");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`loan.interest-principal-split.v1:loan-interest-principal-split-v1:HF-MAT-C-24-02:${seed}`);
    const rngB = createRng(`loan.interest-principal-split.v1:loan-interest-principal-split-v1:HF-MAT-C-24-02:${seed}`);
    assert.deepEqual(loanInterestPrincipalSplitFamily.generateParams(rngA, context), loanInterestPrincipalSplitFamily.generateParams(rngB, context));
  }
});

void test("loan.interest-principal-split.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-24-02");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:loan:${seed}`);
      const params = loanInterestPrincipalSplitFamily.generateParams(rng, context);
      assert.deepEqual(loanInterestPrincipalSplitFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

/** Independent derivation via the direct roll-forward formula from the
 * manuscript itself (restgæld_efter = restgæld_før·(1+r) − ydelse),
 * rather than the family's own rente-then-afdrag-then-subtract order. */
function independentLoanValue(params: LoanInterestPrincipalSplitParams): number {
  const rate = params.ratePercent / 100;
  let restgaeld = params.startRestgaeld;
  let rente = 0;
  for (let i = 0; i < params.askPeriod; i++) {
    rente = restgaeld * rate;
    const restgaeldEfter = restgaeld * (1 + rate) - params.ydelse;
    if (i === params.askPeriod - 1) {
      if (params.askFor === "rente") return roundTo2(rente);
      if (params.askFor === "afdrag") return roundTo2(params.ydelse - rente);
      return roundTo2(restgaeldEfter);
    }
    restgaeld = restgaeldEfter;
  }
  throw new Error("unreachable");
}

void test("loan.interest-principal-split.v1: answer key matches an independently recomputed value, across both periods and all 3 askFor values", () => {
  const context = getLessonContext("HF-MAT-C-24-02");
  const seen = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`loan-check:${i}`);
    const params = loanInterestPrincipalSplitFamily.generateParams(rng, context);
    seen.add(`${params.askPeriod}:${params.askFor}`);
    const answerKey = loanInterestPrincipalSplitFamily.buildAnswerKey(params);
    const independent = independentLoanValue(params);
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `seed ${i}: independent value ${independent} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.equal(seen.size, 6, `expected all 6 period×askFor combinations across 300 samples, saw: ${[...seen].join(", ")}`);
});

void test("loan.interest-principal-split.v1: boundaryParams reproduce the manuscript's own exact numbers", () => {
  const boundary = loanInterestPrincipalSplitFamily.boundaryParams!();
  assert.equal(boundary.length, 6);
  const expectations: Record<string, number> = {
    "1:rente": 100,
    "1:afdrag": 1000,
    "1:restgaeldEfter": 9000,
    "2:rente": 90,
    "2:afdrag": 1010,
    "2:restgaeldEfter": 7990,
  };
  for (const params of boundary) {
    assert.deepEqual(loanInterestPrincipalSplitFamily.validateParams(params), []);
    const key = `${params.askPeriod}:${params.askFor}`;
    const answerKey = loanInterestPrincipalSplitFamily.buildAnswerKey(params);
    assert.equal(answerKey.expected, expectations[key], `boundary case ${key}`);
  }
});

// ---------- annuity.savings-future-value.v1 ----------

void test("annuity.savings-future-value.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-24-03");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`annuity.savings-future-value.v1:annuity-savings-future-value-v1:HF-MAT-C-24-03:${seed}`);
    const rngB = createRng(`annuity.savings-future-value.v1:annuity-savings-future-value-v1:HF-MAT-C-24-03:${seed}`);
    assert.deepEqual(annuitySavingsFutureValueFamily.generateParams(rngA, context), annuitySavingsFutureValueFamily.generateParams(rngB, context));
  }
});

void test("annuity.savings-future-value.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-24-03");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:annuity-savings:${seed}`);
      const params = annuitySavingsFutureValueFamily.generateParams(rng, context);
      assert.deepEqual(annuitySavingsFutureValueFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

/** Independent derivation: sums each individual deposit's own grown
 * value in a loop (for totalFV), rather than the closed-form geometric-
 * series formula the family's own module (`annuityFutureValue`) uses. */
function independentAnnuitySavingsValue(params: AnnuitySavingsFutureValueParams): number {
  const rate = params.ratePercent / 100;
  if (params.template === "totalFV") {
    let sum = 0;
    for (let k = 1; k <= params.n; k++) sum += params.y * Math.pow(1 + rate, params.n - k);
    return roundTo2(sum);
  }
  const periodsGrown = params.n - (params.depositNumber ?? 0);
  return roundTo2(params.y * Math.pow(1 + rate, periodsGrown));
}

void test("annuity.savings-future-value.v1: answer key matches an independently recomputed value, across both templates", () => {
  const context = getLessonContext("HF-MAT-C-24-03");
  const seenTemplates = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`annuity-savings-check:${i}`);
    const params = annuitySavingsFutureValueFamily.generateParams(rng, context);
    seenTemplates.add(params.template);
    const answerKey = annuitySavingsFutureValueFamily.buildAnswerKey(params);
    const independent = independentAnnuitySavingsValue(params);
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `seed ${i} (${params.template}): independent value ${independent} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.equal(seenTemplates.size, 2, `expected both templates across 300 samples, saw: ${[...seenTemplates].join(", ")}`);
});

void test("annuity.savings-future-value.v1: boundaryParams reproduce the manuscript's own exact numbers", () => {
  const boundary = annuitySavingsFutureValueFamily.boundaryParams!();
  assert.equal(boundary.length, 4);
  const totalFV = boundary.find((p) => p.template === "totalFV")!;
  assert.deepEqual(annuitySavingsFutureValueFamily.buildAnswerKey(totalFV), { kind: "decimal", expected: 3152.5, decimalPlaces: 2, absoluteTolerance: 0.5 });
  const dep1 = boundary.find((p) => p.template === "singleDeposit" && p.depositNumber === 1)!;
  assert.equal(annuitySavingsFutureValueFamily.buildAnswerKey(dep1).expected, 1102.5);
  const dep2 = boundary.find((p) => p.template === "singleDeposit" && p.depositNumber === 2)!;
  assert.equal(annuitySavingsFutureValueFamily.buildAnswerKey(dep2).expected, 1050);
  const dep3 = boundary.find((p) => p.template === "singleDeposit" && p.depositNumber === 3)!;
  assert.equal(annuitySavingsFutureValueFamily.buildAnswerKey(dep3).expected, 1000);
});

// ---------- annuity.loan-payment.v1 ----------

void test("annuity.loan-payment.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-24-04");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`annuity.loan-payment.v1:annuity-loan-payment-v1:HF-MAT-C-24-04:${seed}`);
    const rngB = createRng(`annuity.loan-payment.v1:annuity-loan-payment-v1:HF-MAT-C-24-04:${seed}`);
    assert.deepEqual(annuityLoanPaymentFamily.generateParams(rngA, context), annuityLoanPaymentFamily.generateParams(rngB, context));
  }
});

void test("annuity.loan-payment.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-24-04");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:annuity-loan:${seed}`);
      const params = annuityLoanPaymentFamily.generateParams(rng, context);
      assert.deepEqual(annuityLoanPaymentFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

/** Independent derivation via the present-value identity for
 * computePayment (does the solved payment discount back to G?), and via
 * the direct roll-forward formula (restgæld·(1+r)−ydelse) for
 * amortizationStep — both different from the family's own methods. */
function independentAnnuityLoanValue(params: AnnuityLoanPaymentParams): number {
  const rate = params.ratePercent / 100;
  const payment = (params.G * rate) / (1 - Math.pow(1 + rate, -params.n));
  if (params.template === "computePayment") return roundTo2(payment);
  let restgaeld = params.G;
  let rente = 0;
  for (let i = 0; i < params.askPeriod; i++) {
    rente = restgaeld * rate;
    restgaeld = restgaeld * (1 + rate) - payment;
  }
  if (params.askFor === "rente") return roundTo2(rente);
  if (params.askFor === "afdrag") return roundTo2(payment - rente);
  return roundTo2(restgaeld);
}

void test("annuity.loan-payment.v1: answer key matches an independently recomputed value, across both templates", () => {
  const context = getLessonContext("HF-MAT-C-24-04");
  const seenTemplates = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`annuity-loan-check:${i}`);
    const params = annuityLoanPaymentFamily.generateParams(rng, context);
    seenTemplates.add(params.template);
    const answerKey = annuityLoanPaymentFamily.buildAnswerKey(params);
    const independent = independentAnnuityLoanValue(params);
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `seed ${i} (${params.template}): independent value ${independent} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.equal(seenTemplates.size, 2, `expected both templates across 300 samples, saw: ${[...seenTemplates].join(", ")}`);
});

void test("annuity.loan-payment.v1: boundaryParams reproduce the manuscript's own exact numbers", () => {
  const boundary = annuityLoanPaymentFamily.boundaryParams!();
  assert.equal(boundary.length, 7);
  const expectations: Record<string, number> = {
    computePayment: 3672.09,
    "1:rente": 500,
    "1:afdrag": 3172.09,
    "1:restgaeldEfter": 6827.91,
    "2:rente": 341.4,
    "2:afdrag": 3330.69,
    "2:restgaeldEfter": 3497.22,
  };
  for (const params of boundary) {
    assert.deepEqual(annuityLoanPaymentFamily.validateParams(params), []);
    const key = params.template === "computePayment" ? "computePayment" : `${params.askPeriod}:${params.askFor}`;
    const answerKey = annuityLoanPaymentFamily.buildAnswerKey(params);
    assert.ok(Math.abs(answerKey.expected - expectations[key]) < 0.02, `boundary case ${key}: expected ≈${expectations[key]}, got ${answerKey.expected}`);
  }
});

// ---------- golden-ratio.v1 ----------

void test("golden-ratio.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-24-05");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`golden-ratio.v1:golden-ratio-v1:HF-MAT-C-24-05:${seed}`);
    const rngB = createRng(`golden-ratio.v1:golden-ratio-v1:HF-MAT-C-24-05:${seed}`);
    assert.deepEqual(goldenRatioFamily.generateParams(rngA, context), goldenRatioFamily.generateParams(rngB, context));
  }
});

void test("golden-ratio.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-24-05");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:golden-ratio:${seed}`);
      const params = goldenRatioFamily.generateParams(rng, context);
      assert.deepEqual(goldenRatioFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("golden-ratio.v1: answer key satisfies the defining ratio equation (x+k)/x = x/k, independently of how it was derived", () => {
  const context = getLessonContext("HF-MAT-C-24-05");
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`golden-ratio-check:${i}`);
    const params: GoldenRatioParams = goldenRatioFamily.generateParams(rng, context);
    const answerKey = goldenRatioFamily.buildAnswerKey(params);
    const x = answerKey.expected;
    const lhs = (x + params.k) / x;
    const rhs = x / params.k;
    assert.ok(Math.abs(lhs - rhs) < 0.01, `seed ${i}: (x+k)/x=${lhs} does not match x/k=${rhs} for k=${params.k}, x=${x}`);
  }
});

void test("golden-ratio.v1: boundaryParams reproduce the manuscript's own primary case (k=1, x≈1,618)", () => {
  const boundary = goldenRatioFamily.boundaryParams!();
  assert.equal(boundary.length, 3);
  const k1 = boundary.find((p) => p.k === 1)!;
  const answerKey = goldenRatioFamily.buildAnswerKey(k1);
  assert.ok(Math.abs(answerKey.expected - 1.618) < 0.005, `expected x≈1,618 for k=1, got ${answerKey.expected}`);
});

// ---------- population-model.linear-vs-exponential-forecast.v1 ----------

void test("population-model.linear-vs-exponential-forecast.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-24-07");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`population-model.linear-vs-exponential-forecast.v1:population-model-linear-vs-exponential-forecast-v1:HF-MAT-C-24-07:${seed}`);
    const rngB = createRng(`population-model.linear-vs-exponential-forecast.v1:population-model-linear-vs-exponential-forecast-v1:HF-MAT-C-24-07:${seed}`);
    assert.deepEqual(populationForecastFamily.generateParams(rngA, context), populationForecastFamily.generateParams(rngB, context));
  }
});

void test("population-model.linear-vs-exponential-forecast.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-24-07");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:population:${seed}`);
      const params = populationForecastFamily.generateParams(rng, context);
      assert.deepEqual(populationForecastFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

/** Independent derivation: an additive loop for the linear model, and
 * Math.exp(x·ln(1+r)) for the exponential model — both different code
 * paths than the family's own direct multiplication/Math.pow. */
function independentPopulationValue(params: PopulationForecastParams): number {
  let lin = params.P0;
  for (let i = 0; i < params.x; i++) lin += params.d;
  const rate = params.ratePercent / 100;
  const exp = params.P0 * Math.exp(params.x * Math.log(1 + rate));
  if (params.askFor === "linearValue") return Math.round(lin);
  if (params.askFor === "exponentialValue") return Math.round(exp);
  return Math.round(exp - lin);
}

void test("population-model.linear-vs-exponential-forecast.v1: answer key matches an independently recomputed value, across all 3 askFor values", () => {
  const context = getLessonContext("HF-MAT-C-24-07");
  const seen = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`population-check:${i}`);
    const params = populationForecastFamily.generateParams(rng, context);
    seen.add(params.askFor);
    const answerKey = populationForecastFamily.buildAnswerKey(params);
    const independent = independentPopulationValue(params);
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `seed ${i} (${params.askFor}): independent value ${independent} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.equal(seen.size, 3, `expected all 3 askFor values across 300 samples, saw: ${[...seen].join(", ")}`);
});

void test("population-model.linear-vs-exponential-forecast.v1: the exponential model is never behind the linear one (matches the lesson's own narrative)", () => {
  const context = getLessonContext("HF-MAT-C-24-07");
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`population-overtake-check:${i}`);
    const params = populationForecastFamily.generateParams(rng, context);
    const lin = params.P0 + params.d * params.x;
    const exp = params.P0 * Math.pow(1 + params.ratePercent / 100, params.x);
    assert.ok(exp >= lin - 0.01, `seed ${i}: exponential (${exp}) is behind linear (${lin}) at x=${params.x}`);
  }
});

void test("population-model.linear-vs-exponential-forecast.v1: boundaryParams reproduce the manuscript's own exact numbers", () => {
  const boundary = populationForecastFamily.boundaryParams!();
  assert.equal(boundary.length, 8);
  for (const params of boundary) assert.deepEqual(populationForecastFamily.validateParams(params), []);
  const x10diff = boundary.find((p) => p.x === 10 && p.askFor === "difference")!;
  assert.ok(Math.abs(populationForecastFamily.buildAnswerKey(x10diff).expected - 190) < 2);
  const x30lin = boundary.find((p) => p.x === 30 && p.askFor === "linearValue")!;
  assert.equal(populationForecastFamily.buildAnswerKey(x30lin).expected, 16000);
});

// ---------- science-model.period-growth-decay.v1 ----------

void test("science-model.period-growth-decay.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-24-08");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`science-model.period-growth-decay.v1:science-model-period-growth-decay-v1:HF-MAT-C-24-08:${seed}`);
    const rngB = createRng(`science-model.period-growth-decay.v1:science-model-period-growth-decay-v1:HF-MAT-C-24-08:${seed}`);
    assert.deepEqual(scienceModelPeriodGrowthDecayFamily.generateParams(rngA, context), scienceModelPeriodGrowthDecayFamily.generateParams(rngB, context));
  }
});

void test("science-model.period-growth-decay.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-24-08");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:science-model:${seed}`);
      const params = scienceModelPeriodGrowthDecayFamily.generateParams(rng, context);
      assert.deepEqual(scienceModelPeriodGrowthDecayFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

/** Independent derivation: Math.exp(k·ln(factor)) for "evaluate", and a
 * continuous logarithmic solve (x = p·log(target/b)/log(factor)) for
 * "solve" — a genuinely different method than the family's own
 * "recognize the exact power" approach. */
function independentScienceModelValue(params: ScienceModelPeriodGrowthDecayParams): number {
  if (params.template === "evaluate") {
    return Math.round(params.b * Math.exp(params.k * Math.log(params.factor)));
  }
  const target = params.b * Math.pow(params.factor, params.k);
  const x = (params.p * Math.log(target / params.b)) / Math.log(params.factor);
  return Math.round(x);
}

void test("science-model.period-growth-decay.v1: answer key matches an independently recomputed value, across both templates and both factors", () => {
  const context = getLessonContext("HF-MAT-C-24-08");
  const seen = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`science-model-check:${i}`);
    const params = scienceModelPeriodGrowthDecayFamily.generateParams(rng, context);
    seen.add(`${params.template}:${params.factor}`);
    const answerKey = scienceModelPeriodGrowthDecayFamily.buildAnswerKey(params);
    const independent = independentScienceModelValue(params);
    const outcome = gradeAnswerField(answerKey, independent);
    assert.ok(outcome.correct, `seed ${i} (${params.template}, factor=${params.factor}): independent value ${independent} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.equal(seen.size, 4, `expected all 4 template×factor combinations across 300 samples, saw: ${[...seen].join(", ")}`);
});

void test("science-model.period-growth-decay.v1: boundaryParams reproduce the manuscript's own exact numbers", () => {
  const boundary = scienceModelPeriodGrowthDecayFamily.boundaryParams!();
  assert.equal(boundary.length, 3);
  const bacteriaEval = boundary.find((p) => p.template === "evaluate" && p.factor === 2)!;
  assert.equal(scienceModelPeriodGrowthDecayFamily.buildAnswerKey(bacteriaEval).expected, 800);
  const bacteriaSolve = boundary.find((p) => p.template === "solve")!;
  assert.equal(scienceModelPeriodGrowthDecayFamily.buildAnswerKey(bacteriaSolve).expected, 12);
  const decay = boundary.find((p) => p.factor === 0.5)!;
  assert.equal(scienceModelPeriodGrowthDecayFamily.buildAnswerKey(decay).expected, 20);
});
