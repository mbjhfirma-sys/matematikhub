import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { createRng } from "../src/lib/exercise-generation/rng";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { gradeAnswerField } from "../src/lib/curriculum-pipeline/answer-kinds";
import { groupedStatsIntervalBasicsFamily } from "../src/lib/exercise-generation/families/grouped-stats-interval-basics";
import { groupedStatsIntervalTableFamily } from "../src/lib/exercise-generation/families/grouped-stats-interval-table";
import { groupedStatsHistogramReadFamily } from "../src/lib/exercise-generation/families/grouped-stats-histogram-read";
import { groupedStatsSumkurveInterpolateFamily } from "../src/lib/exercise-generation/families/grouped-stats-sumkurve-interpolate";
import { groupedStatsSumkurveConstructFamily } from "../src/lib/exercise-generation/families/grouped-stats-sumkurve-construct";
import { statisticsChartTypeClassifyFamily } from "../src/lib/exercise-generation/families/statistics-chart-type-classify";
import { statisticsClaimEvaluateFamily } from "../src/lib/exercise-generation/families/statistics-claim-evaluate";

/**
 * Chapter 20 (Grupperet statistik) — all 4 new families, all with a
 * mixed `AnswerField` answer kind (sometimes `DecimalField`, sometimes
 * `CategoricalField`, depending on the generated instance's `askFor`) —
 * same pattern chapter 19 established for its own box-plot families.
 * Dedicated tests per family rather than the shared `checkFamily`
 * harness, since none of these four is pure-`DecimalField`.
 */

function sortedMedian(sorted: number[]): number {
  const n = sorted.length;
  const mid = Math.floor(n / 2);
  return n % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
}

// grouped-stats.interval-basics.v1
void test("grouped-stats.interval-basics.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-20-02");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`grouped-stats.interval-basics.v1:grouped-stats-interval-basics-v1:HF-MAT-C-20-02:${seed}`);
    const rngB = createRng(`grouped-stats.interval-basics.v1:grouped-stats-interval-basics-v1:HF-MAT-C-20-02:${seed}`);
    assert.deepEqual(groupedStatsIntervalBasicsFamily.generateParams(rngA, context), groupedStatsIntervalBasicsFamily.generateParams(rngB, context));
  }
});

void test("grouped-stats.interval-basics.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-20-02");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:interval-basics:${seed}`);
      const params = groupedStatsIntervalBasicsFamily.generateParams(rng, context);
      assert.deepEqual(groupedStatsIntervalBasicsFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("grouped-stats.interval-basics.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-20-02");
  const seenAskFor = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`interval-basics-check:${i}`);
    const params = groupedStatsIntervalBasicsFamily.generateParams(rng, context);
    seenAskFor.add(params.askFor);
    const answerKey = groupedStatsIntervalBasicsFamily.buildAnswerKey(params);
    if (params.askFor === "hvilket-interval") {
      let expectedIndex = -1;
      for (let j = 0; j < params.boundaries.length - 1; j++) {
        if (params.value >= params.boundaries[j] && params.value < params.boundaries[j + 1]) {
          expectedIndex = j;
          break;
        }
      }
      const expected = `${params.boundaries[expectedIndex]}-${params.boundaries[expectedIndex + 1]}`;
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `seed ${i}: expected "${expected}"`);
    } else {
      const expected = params.askFor === "bredde" ? params.upper - params.lower : (params.lower + params.upper) / 2;
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `seed ${i}: independent value ${expected} was graded incorrect`);
    }
  }
  assert.deepEqual(seenAskFor, new Set(["bredde", "midtpunkt", "hvilket-interval"]));
});

// grouped-stats.interval-table.v1
void test("grouped-stats.interval-table.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-20-03");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`grouped-stats.interval-table.v1:grouped-stats-interval-table-v1:HF-MAT-C-20-03:${seed}`);
    const rngB = createRng(`grouped-stats.interval-table.v1:grouped-stats-interval-table-v1:HF-MAT-C-20-03:${seed}`);
    assert.deepEqual(groupedStatsIntervalTableFamily.generateParams(rngA, context), groupedStatsIntervalTableFamily.generateParams(rngB, context));
  }
});

void test("grouped-stats.interval-table.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-20-03");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:interval-table:${seed}`);
      const params = groupedStatsIntervalTableFamily.generateParams(rng, context);
      assert.deepEqual(groupedStatsIntervalTableFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("grouped-stats.interval-table.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-20-03");
  const seenAskFor = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`interval-table-check:${i}`);
    const params = groupedStatsIntervalTableFamily.generateParams(rng, context);
    seenAskFor.add(params.askFor);
    const counts = new Array(params.boundaries.length - 1).fill(0) as number[];
    for (const v of params.dataset) {
      for (let j = 0; j < params.boundaries.length - 1; j++) {
        if (v >= params.boundaries[j] && v < params.boundaries[j + 1]) {
          counts[j]++;
          break;
        }
      }
    }
    const total = params.dataset.length;
    let expected: number;
    if (params.askFor === "hyppighed") expected = counts[params.targetIndex];
    else if (params.askFor === "frekvens") expected = (counts[params.targetIndex] / total) * 100;
    else if (params.askFor === "kumuleret-frekvens") {
      let running = 0;
      for (let j = 0; j <= params.targetIndex; j++) running += counts[j];
      expected = (running / total) * 100;
    } else {
      let sumProducts = 0;
      for (let j = 0; j < counts.length; j++) sumProducts += ((params.boundaries[j] + params.boundaries[j + 1]) / 2) * counts[j];
      expected = sumProducts / total;
    }
    const decimalPlaces = params.askFor === "hyppighed" ? 0 : params.askFor === "middelvaerdi" ? 2 : 1;
    const rounded = Math.round(expected * 10 ** decimalPlaces) / 10 ** decimalPlaces;
    const answerKey = groupedStatsIntervalTableFamily.buildAnswerKey(params);
    const outcome = gradeAnswerField(answerKey, rounded);
    assert.ok(outcome.correct, `seed ${i}: independent value ${rounded} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  // HF-MAT-C-20-03's own askFor weights heavily favor "hyppighed" (its
  // own lesson), so "middelvaerdi" (weight 0.1 of ~5.5 total) is rare
  // enough that 100 seeds can miss it by chance — a soft diversity
  // check (same precedent as other chapters' own diversity assertions)
  // rather than requiring every template to appear in this one lesson's
  // own sample.
  assert.ok(seenAskFor.size >= 3, `expected real diversity across templates, got ${[...seenAskFor]}`);
});

// grouped-stats.histogram-read.v1
void test("grouped-stats.histogram-read.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-20-08");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`grouped-stats.histogram-read.v1:grouped-stats-histogram-read-v1:HF-MAT-C-20-08:${seed}`);
    const rngB = createRng(`grouped-stats.histogram-read.v1:grouped-stats-histogram-read-v1:HF-MAT-C-20-08:${seed}`);
    assert.deepEqual(groupedStatsHistogramReadFamily.generateParams(rngA, context), groupedStatsHistogramReadFamily.generateParams(rngB, context));
  }
});

void test("grouped-stats.histogram-read.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-20-08");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:histogram-read:${seed}`);
      const params = groupedStatsHistogramReadFamily.generateParams(rng, context);
      assert.deepEqual(groupedStatsHistogramReadFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

void test("grouped-stats.histogram-read.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-20-08");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`histogram-read-check:${i}`);
    const params = groupedStatsHistogramReadFamily.generateParams(rng, context);
    const answerKey = groupedStatsHistogramReadFamily.buildAnswerKey(params);
    if (params.askFor === "hoejeste-interval") {
      let maxIndex = 0;
      for (let j = 1; j < params.frequencies.length; j++) if (params.frequencies[j] > params.frequencies[maxIndex]) maxIndex = j;
      const expected = `${params.boundaries[maxIndex]}-${params.boundaries[maxIndex + 1]}`;
      const outcome = gradeAnswerField(answerKey, expected);
      assert.ok(outcome.correct, `seed ${i}: expected "${expected}"`);
    } else {
      let sum = 0;
      for (let j = params.fromIndex; j <= params.toIndex; j++) sum += params.frequencies[j];
      const outcome = gradeAnswerField(answerKey, sum);
      assert.ok(outcome.correct, `seed ${i}: independent value ${sum} was graded incorrect`);
    }
  }
});

void test("grouped-stats.histogram-read.v1: buildPromptDa no longer spells out the interval:frequency table as text", () => {
  const params = { boundaries: [0, 10, 20, 30, 40], frequencies: [10, 40, 30, 20], fromIndex: 1, toIndex: 1, askFor: "hoejeste-interval" as const };
  const prompt = groupedStatsHistogramReadFamily.buildPromptDa(params);
  assert.ok(!prompt.includes("[0;10["), `prompt should not spell out the raw interval table any more: ${prompt}`);
});

// grouped-stats.sumkurve-interpolate.v1
void test("grouped-stats.sumkurve-interpolate.v1: same seed reproduces an identical generated instance", () => {
  const context = getLessonContext("HF-MAT-C-20-11");
  for (const seed of ["1", "2", "42", "hello-world", "åøæ"]) {
    const rngA = createRng(`grouped-stats.sumkurve-interpolate.v1:grouped-stats-sumkurve-interpolate-v1:HF-MAT-C-20-11:${seed}`);
    const rngB = createRng(`grouped-stats.sumkurve-interpolate.v1:grouped-stats-sumkurve-interpolate-v1:HF-MAT-C-20-11:${seed}`);
    assert.deepEqual(groupedStatsSumkurveInterpolateFamily.generateParams(rngA, context), groupedStatsSumkurveInterpolateFamily.generateParams(rngB, context));
  }
});

void test("grouped-stats.sumkurve-interpolate.v1: property — generateParams's own output always passes validateParams", () => {
  const context = getLessonContext("HF-MAT-C-20-11");
  fc.assert(
    fc.property(fc.string(), (seed) => {
      const rng = createRng(`property:sumkurve-interpolate:${seed}`);
      const params = groupedStatsSumkurveInterpolateFamily.generateParams(rng, context);
      assert.deepEqual(groupedStatsSumkurveInterpolateFamily.validateParams(params), []);
    }),
    { numRuns: 200 },
  );
});

function percentileToValue(boundaries: number[], cumulativePercents: number[], p: number): number {
  for (let i = 0; i < boundaries.length - 1; i++) {
    const y1 = cumulativePercents[i];
    const y2 = cumulativePercents[i + 1];
    if (p >= y1 && p <= y2) {
      const x1 = boundaries[i];
      const x2 = boundaries[i + 1];
      return x1 + ((p - y1) / (y2 - y1)) * (x2 - x1);
    }
  }
  throw new Error("out of range");
}

function valueToPercentile(boundaries: number[], cumulativePercents: number[], x: number): number {
  for (let i = 0; i < boundaries.length - 1; i++) {
    const x1 = boundaries[i];
    const x2 = boundaries[i + 1];
    if (x >= x1 && x <= x2) {
      const y1 = cumulativePercents[i];
      const y2 = cumulativePercents[i + 1];
      return y1 + ((x - x1) / (x2 - x1)) * (y2 - y1);
    }
  }
  throw new Error("out of range");
}

void test("grouped-stats.sumkurve-interpolate.v1: every template matches an independently recomputed value", () => {
  const context = getLessonContext("HF-MAT-C-20-11");
  const seenAskFor = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`sumkurve-interpolate-check:${i}`);
    const params = groupedStatsSumkurveInterpolateFamily.generateParams(rng, context);
    seenAskFor.add(params.askFor);
    const answerKey = groupedStatsSumkurveInterpolateFamily.buildAnswerKey(params);
    let expected: number;
    if (params.askFor === "fraktil") expected = percentileToValue(params.boundaries, params.cumulativePercents, params.targetPercentile);
    else if (params.askFor === "andel-ved-vaerdi") expected = valueToPercentile(params.boundaries, params.cumulativePercents, params.targetValue);
    else expected = valueToPercentile(params.boundaries, params.cumulativePercents, params.valueTo) - valueToPercentile(params.boundaries, params.cumulativePercents, params.valueFrom);
    const rounded = Math.round(expected * 10) / 10;
    const outcome = gradeAnswerField(answerKey, rounded);
    assert.ok(outcome.correct, `seed ${i}: independent value ${rounded} was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.deepEqual(seenAskFor, new Set(["fraktil", "andel-ved-vaerdi", "andel-mellem-to-vaerdier"]));
});

void test("grouped-stats.sumkurve-interpolate.v1: buildPromptDa still gives the curve's exact coordinates as text (design ruling: exact-interpolation tolerance needs exact input)", () => {
  const params = { boundaries: [0, 10, 20, 30, 40], cumulativePercents: [0, 10, 50, 80, 100], askFor: "fraktil" as const, targetPercentile: 50 };
  const prompt = groupedStatsSumkurveInterpolateFamily.buildPromptDa(params);
  assert.ok(prompt.includes("(0, 0%)") || prompt.includes("(0,0%)"), `prompt should still give exact coordinates: ${prompt}`);
});

void test("grouped-stats.sumkurve-construct.v1: generates frequencies summing to 100 across many seeds", () => {
  const context = getLessonContext("HF-MAT-C-20-10");
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`sumkurve-construct-check:${i}`);
    const params = groupedStatsSumkurveConstructFamily.generateParams(rng, context);
    assert.equal(
      params.frequenciesPercent.reduce((a, b) => a + b, 0),
      100,
      `seed ${i}: frequencies ${JSON.stringify(params.frequenciesPercent)} don't sum to 100`,
    );
    assert.equal(params.boundaries.length, params.frequenciesPercent.length + 1);
  }
});

void test("grouped-stats.sumkurve-construct.v1: answer key is the manuscript's own worked example", () => {
  const params = { boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [10, 40, 30, 20] };
  const key = groupedStatsSumkurveConstructFamily.buildAnswerKey(params);
  assert.equal(key.kind, "ordered_list");
  const flat = key.expected.map((f) => (f as { expected: number }).expected);
  assert.deepEqual(flat, [0, 0, 10, 10, 20, 50, 30, 80, 40, 100]);
  const outcome = gradeAnswerField(key, flat);
  assert.ok(outcome.correct, "the exact worked-example coordinates must grade as correct");
});

void test("grouped-stats.sumkurve-construct.v1: referenceCheck rejects a non-monotonic cumulative sequence", () => {
  const params = { boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [10, 40, 30, 20] };
  const flat = [0, 0, 10, 10, 20, 50, 30, 30, 40, 100]; // y goes 50 -> 30: decreasing
  const badKey = { kind: "ordered_list" as const, expected: flat.map((v) => ({ kind: "decimal" as const, expected: v, decimalPlaces: 0, absoluteTolerance: 0 })) };
  const result = groupedStatsSumkurveConstructFamily.referenceCheck!(params, badKey);
  assert.equal(result.ok, false);
});

void test("grouped-stats.sumkurve-construct.v1: boundaryParams all pass validateParams", () => {
  const boundary = groupedStatsSumkurveConstructFamily.boundaryParams?.() ?? [];
  assert.ok(boundary.length >= 1);
  for (const params of boundary) {
    assert.deepEqual(groupedStatsSumkurveConstructFamily.validateParams(params), []);
  }
});

// statistics-chart-type.classify.v1
void test("statistics-chart-type.classify.v1: generates both chart kinds across many seeds, each passing validateParams", () => {
  const context = getLessonContext("HF-MAT-C-20-09");
  const seenKinds = new Set<string>();
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`chart-type-classify-check:${i}`);
    const params = statisticsChartTypeClassifyFamily.generateParams(rng, context);
    seenKinds.add(params.chartKind);
    assert.deepEqual(statisticsChartTypeClassifyFamily.validateParams(params), []);
  }
  assert.deepEqual(seenKinds, new Set(["bar", "histogram"]));
});

void test("statistics-chart-type.classify.v1: the answer key always names the chart's own real kind", () => {
  for (let i = 0; i < 100; i++) {
    const rng = createRng(`chart-type-classify-answer:${i}`);
    const context = getLessonContext("HF-MAT-C-20-09");
    const params = statisticsChartTypeClassifyFamily.generateParams(rng, context);
    const answerKey = statisticsChartTypeClassifyFamily.buildAnswerKey(params);
    const expected = params.chartKind === "bar" ? "søjlediagram" : "histogram";
    const outcome = gradeAnswerField(answerKey, expected);
    assert.ok(outcome.correct, `seed ${i}: expected "${expected}" to grade correct against ${JSON.stringify(answerKey)}`);
  }
});

void test("statistics-chart-type.classify.v1: boundaryParams reproduces the manuscript's own two worked examples", () => {
  const boundary = statisticsChartTypeClassifyFamily.boundaryParams?.() ?? [];
  assert.ok(boundary.length >= 2);
  const barExample = boundary.find((p) => p.chartKind === "bar");
  const histogramExample = boundary.find((p) => p.chartKind === "histogram");
  assert.ok(barExample && "categories" in barExample && barExample.categories.length === 4);
  assert.ok(histogramExample && "boundaries" in histogramExample && histogramExample.boundaries.length === 4);
  for (const params of boundary) {
    assert.deepEqual(statisticsChartTypeClassifyFamily.validateParams(params), []);
  }
});

// statistics-claim-evaluate.v1
void test("statistics-claim-evaluate.v1: generates all three claim types across many seeds, each passing validateParams", () => {
  const context = getLessonContext("HF-MAT-C-20-16");
  const seenTypes = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`claim-evaluate-check:${i}`);
    const params = statisticsClaimEvaluateFamily.generateParams(rng, context);
    seenTypes.add(params.claimType);
    assert.deepEqual(statisticsClaimEvaluateFamily.validateParams(params), []);
  }
  assert.deepEqual(seenTypes, new Set(["stoerste-andel-i-interval", "kumuleret-til-vaerdi", "gennemsnit-lig-median"]));
});

void test("statistics-claim-evaluate.v1: every claim type's truth value matches an independent recomputation, with both sandt and falsk seen", () => {
  const context = getLessonContext("HF-MAT-C-20-16");
  const seenTruthValues = new Set<string>();
  for (let i = 0; i < 300; i++) {
    const rng = createRng(`claim-evaluate-truth:${i}`);
    const params = statisticsClaimEvaluateFamily.generateParams(rng, context);
    const answerKey = statisticsClaimEvaluateFamily.buildAnswerKey(params);

    let expectedTruth: "sandt" | "falsk";
    if (params.claimType === "stoerste-andel-i-interval") {
      let maxIndex = 0;
      for (let j = 1; j < params.frequenciesPercent.length; j++) if (params.frequenciesPercent[j] > params.frequenciesPercent[maxIndex]) maxIndex = j;
      expectedTruth = params.claimIntervalIndex === maxIndex ? "sandt" : "falsk";
    } else if (params.claimType === "kumuleret-til-vaerdi") {
      let cumulative = 0;
      for (let j = 0; j < params.claimBoundaryIndex; j++) cumulative += params.frequenciesPercent[j];
      expectedTruth = cumulative === params.claimPercent ? "sandt" : "falsk";
    } else {
      let mean = 0;
      for (let j = 0; j < params.frequenciesPercent.length; j++) {
        const midpoint = (params.boundaries[j] + params.boundaries[j + 1]) / 2;
        mean += midpoint * (params.frequenciesPercent[j] / 100);
      }
      expectedTruth = Math.round(mean) === params.claimedValue ? "sandt" : "falsk";
    }

    seenTruthValues.add(expectedTruth);
    const outcome = gradeAnswerField(answerKey, expectedTruth);
    assert.ok(outcome.correct, `seed ${i}: independently recomputed truth value "${expectedTruth}" was graded incorrect against ${JSON.stringify(answerKey)}`);
  }
  assert.deepEqual(seenTruthValues, new Set(["sandt", "falsk"]));
});

void test("statistics-claim-evaluate.v1: regression — the mean claim's wording and grading agree (prior bug: 'præcis' wording with a loose tolerance)", () => {
  // boundaries [0,10,20,30], frequencies [21,30,49] -> mean = 5*.21+15*.30+25*.49 = 17.8,
  // which rounds to 18. The claim is worded as an explicit rounded estimate (not "præcis"),
  // and the grading now uses the exact same Math.round the wording describes.
  const params = { claimType: "gennemsnit-lig-median" as const, boundaries: [0, 10, 20, 30], frequenciesPercent: [21, 30, 49], claimedValue: 18 };
  assert.deepEqual(statisticsClaimEvaluateFamily.validateParams(params), []);
  const answerKey = statisticsClaimEvaluateFamily.buildAnswerKey(params);
  assert.deepEqual(answerKey.accepted, ["sandt"]);
  const check = statisticsClaimEvaluateFamily.referenceCheck!(params, answerKey);
  assert.equal(check.ok, true);
  const prompt = statisticsClaimEvaluateFamily.buildPromptDa(params);
  assert.ok(!prompt.includes("præcis"), `prompt should not claim exactness for a rounded estimate: ${prompt}`);
  assert.ok(prompt.includes("afrundet"), `prompt should explicitly say the claimed value is a rounded estimate: ${prompt}`);
});

void test("statistics-claim-evaluate.v1: explanation never unconditionally claims mean and median can't coincide", () => {
  // boundaries [0,10,20,30,40], frequencies [20,30,30,20] is symmetric: mean = 20,
  // and the 50%-cumulative point also lands exactly at boundary 20 -> median = 20 too.
  const params = { claimType: "gennemsnit-lig-median" as const, boundaries: [0, 10, 20, 30, 40], frequenciesPercent: [20, 30, 30, 20], claimedValue: 20 };
  assert.deepEqual(statisticsClaimEvaluateFamily.validateParams(params), []);
  const explanation = statisticsClaimEvaluateFamily.buildExplanationDa(params);
  assert.ok(!explanation.includes("ikke det samme") || explanation.includes("faktisk ens"), `explanation must not falsely claim mean/median differ when they actually coincide here: ${explanation}`);
  const hints = statisticsClaimEvaluateFamily.buildHintsDa(params);
  for (const hint of hints) {
    assert.ok(!/ikke.*det samme som middelværdien|aldrig.*samme/i.test(hint), `hint should not absolutely rule out mean/median coinciding: ${hint}`);
  }
});

void test("statistics-claim-evaluate.v1: boundaryParams reproduces the manuscript's own two worked claims", () => {
  const boundary = statisticsClaimEvaluateFamily.boundaryParams?.() ?? [];
  assert.ok(boundary.length >= 2);
  for (const params of boundary) {
    assert.deepEqual(statisticsClaimEvaluateFamily.validateParams(params), []);
  }
});

void test("all four chapter-20 families: boundaryParams all pass validateParams", () => {
  const families = [groupedStatsIntervalBasicsFamily, groupedStatsIntervalTableFamily, groupedStatsHistogramReadFamily, groupedStatsSumkurveInterpolateFamily];
  for (const family of families) {
    const boundary = family.boundaryParams?.() ?? [];
    assert.ok(boundary.length >= 2, `${family.familyId} should define at least 2 boundaryParams`);
    for (const params of boundary) {
      assert.deepEqual(family.validateParams(params as never), [], `${family.familyId}: boundary instance ${JSON.stringify(params)} must itself pass validateParams`);
    }
  }
});

void test("sortedMedian helper sanity check (used across this file's independent recomputations)", () => {
  assert.equal(sortedMedian([1, 2, 3]), 2);
  assert.equal(sortedMedian([1, 2, 3, 4]), 2.5);
});
