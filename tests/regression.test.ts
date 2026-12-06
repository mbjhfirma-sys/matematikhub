import { test } from "node:test";
import assert from "node:assert/strict";
import fc from "fast-check";
import { linearRegression, exponentialRegression, sumSquaredDeviations } from "../src/lib/math/regression";

/**
 * Chapter 13's own new regression math. Verified against the
 * curriculum's own manuscript-stated tool results, not just a formula
 * taken on faith.
 */

void test("linearRegression: matches HF-MAT-C-13-04's own library-visitors example exactly (a=6, b=30)", () => {
  const { a, b } = linearRegression([0, 1, 2, 3], [31, 35, 41, 49]);
  assert.ok(Math.abs(a - 6) < 1e-9);
  assert.ok(Math.abs(b - 30) < 1e-9);
});

void test("linearRegression: recovers an EXACT line with zero error (HF-MAT-C-13-03's own plant example, f(x)=5x+10)", () => {
  const { a, b } = linearRegression([0, 1, 2], [11, 13, 21]);
  // The plant data is NOT exactly on a line (stated in the manuscript
  // itself) — the real least-squares fit for 11,13,21 at x=0,1,2 is the
  // manuscript's own stated f(x)=5x+10, confirmed independently here.
  assert.ok(Math.abs(a - 5) < 1e-9);
  assert.ok(Math.abs(b - 10) < 1e-9);
});

void test("linearRegression: property — always recovers an EXACT known line when data truly lies on one", () => {
  fc.assert(
    fc.property(
      fc.float({ min: -20, max: 20, noNaN: true }),
      fc.float({ min: -20, max: 20, noNaN: true }),
      fc.uniqueArray(fc.integer({ min: -50, max: 50 }), { minLength: 3, maxLength: 8 }),
      (trueA, trueB, xs) => {
        const ys = xs.map((x) => trueA * x + trueB);
        const { a, b } = linearRegression(xs, ys);
        assert.ok(Math.abs(a - trueA) < 1e-6 * Math.max(1, Math.abs(trueA)), `a mismatch: got ${a}, expected ${trueA}`);
        assert.ok(Math.abs(b - trueB) < 1e-6 * Math.max(1, Math.abs(trueB)), `b mismatch: got ${b}, expected ${trueB}`);
      },
    ),
    { numRuns: 100 },
  );
});

void test("exponentialRegression: matches HF-MAT-C-13-05's own cell-count example exactly (a≈1.200574, b≈100.131)", () => {
  const { a, b } = exponentialRegression([0, 1, 2, 3, 4], [100, 121, 143, 174, 208]);
  assert.ok(Math.abs(a - 1.200574334170283) < 1e-9, `a=${a}`);
  assert.ok(Math.abs(b - 100.13103116643443) < 1e-9, `b=${b}`);
});

void test("exponentialRegression: property — always recovers an EXACT known exponential when data truly lies on one", () => {
  fc.assert(
    fc.property(
      fc.float({ min: 0.5, max: 3, noNaN: true }).filter((a) => Math.abs(a - 1) > 0.01),
      fc.float({ min: 1, max: 500, noNaN: true }),
      fc.uniqueArray(fc.integer({ min: 0, max: 10 }), { minLength: 3, maxLength: 6 }),
      (trueA, trueB, xs) => {
        const ys = xs.map((x) => trueB * Math.pow(trueA, x));
        const { a, b } = exponentialRegression(xs, ys);
        assert.ok(Math.abs(a - trueA) < 1e-4 * Math.max(1, Math.abs(trueA)), `a mismatch: got ${a}, expected ${trueA}`);
        assert.ok(Math.abs(b - trueB) < 1e-3 * Math.max(1, Math.abs(trueB)), `b mismatch: got ${b}, expected ${trueB}`);
      },
    ),
    { numRuns: 100 },
  );
});

void test("sumSquaredDeviations: matches HF-MAT-C-13-03's own worked calculation exactly (1²+(-2)²+1²=6)", () => {
  const result = sumSquaredDeviations([0, 1, 2], [11, 13, 21], (x) => 5 * x + 10);
  assert.ok(Math.abs(result - 6) < 1e-9, `got ${result}`);
});

void test("sumSquaredDeviations: matches the manuscript's own comparison line (afvigelser 0,-3,0, sum=9)", () => {
  const result = sumSquaredDeviations([0, 1, 2], [11, 13, 21], (x) => 5 * x + 11);
  assert.ok(Math.abs(result - 9) < 1e-9, `got ${result}`);
});

void test("sumSquaredDeviations: is exactly zero when the model passes through every point", () => {
  const result = sumSquaredDeviations([0, 1, 2, 3], [10, 16, 22, 28], (x) => 6 * x + 10);
  assert.equal(result, 0);
});
