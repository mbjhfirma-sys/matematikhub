import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeMean,
  computeMedian,
  computeQuartiles,
  computeRange,
  computeIQR,
  validateStatisticsAnswer,
  explainStat,
} from "../src/lib/validation/statistics-task";

// HF-MAT-C-19-11's own first worked example: 9 sorted observations,
// manuscript's own answer: median=10, Q1=5, Q3=15.
const EXAMPLE_ODD = [2, 4, 6, 8, 10, 12, 14, 16, 18];
// The manuscript's own second example ("Lad os prøve med otte
// observationer"): 8 sorted observations, median=8, Q1=4, Q3=12.
const EXAMPLE_EVEN = [1, 3, 5, 7, 9, 11, 13, 15];

void test("computeQuartiles: matches the lesson's own 9-observation example exactly", () => {
  assert.deepEqual(computeQuartiles(EXAMPLE_ODD), { q1: 5, median: 10, q3: 15 });
});

void test("computeQuartiles: matches the lesson's own 8-observation example exactly", () => {
  assert.deepEqual(computeQuartiles(EXAMPLE_EVEN), { q1: 4, median: 8, q3: 12 });
});

void test("computeQuartiles: the centre observation is excluded from both halves when n is odd", () => {
  // If the centre (10) leaked into either half, Q1/Q3 would come out
  // different from the manuscript's own answer.
  const { q1, q3 } = computeQuartiles(EXAMPLE_ODD);
  assert.notEqual(q1, 6); // would be avg(4,6,8)-ish-wrong if 10 leaked in
  assert.equal(q1, 5);
  assert.equal(q3, 15);
});

void test("computeMedian: unsorted input is handled the same as sorted", () => {
  assert.equal(computeMedian([18, 2, 14, 6, 10, 4, 16, 8, 12]), 10);
  assert.equal(computeMedian([15, 3, 11, 7, 1, 13, 5, 9]), 8);
});

void test("computeMean: plain arithmetic mean", () => {
  assert.equal(computeMean([2, 4, 6]), 4);
});

void test("computeRange and computeIQR: derived from the same two examples", () => {
  assert.equal(computeRange(EXAMPLE_ODD), 16);
  assert.equal(computeIQR(EXAMPLE_ODD), 10);
  assert.equal(computeRange(EXAMPLE_EVEN), 14);
  assert.equal(computeIQR(EXAMPLE_EVEN), 8);
});

void test("validateStatisticsAnswer: accepts the correct value, rejects a wrong one", () => {
  assert.equal(validateStatisticsAnswer(EXAMPLE_ODD, "q1", 5), true);
  assert.equal(validateStatisticsAnswer(EXAMPLE_ODD, "q1", 6), false);
  assert.equal(validateStatisticsAnswer(EXAMPLE_ODD, "median", 10.02), true);
});

void test("validateStatisticsAnswer: never throws on malformed input", () => {
  assert.doesNotThrow(() => validateStatisticsAnswer([], "median", 5));
  assert.equal(validateStatisticsAnswer([], "median", 5), false);
  assert.doesNotThrow(() => validateStatisticsAnswer(EXAMPLE_ODD, "median", NaN));
  assert.equal(validateStatisticsAnswer(EXAMPLE_ODD, "median", NaN), false);
});

void test("explainStat: generated text matches the lesson's own numbers for both examples", () => {
  assert.match(explainStat(EXAMPLE_ODD, "q1"), /4, 6/);
  assert.match(explainStat(EXAMPLE_ODD, "q1"), /= 5\.$/);
  assert.match(explainStat(EXAMPLE_ODD, "q3"), /14, 16/);
  assert.match(explainStat(EXAMPLE_ODD, "q3"), /= 15\.$/);
  assert.match(explainStat(EXAMPLE_EVEN, "q1"), /= 4\.$/);
  assert.match(explainStat(EXAMPLE_EVEN, "q3"), /= 12\.$/);
});
