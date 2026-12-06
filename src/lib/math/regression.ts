/**
 * Least-squares regression — chapter 13 ("Regression og matematisk
 * modellering")'s own new computational need; nothing in the codebase
 * already did statistical curve-fitting (confirmed by grep before
 * writing this). Both functions are verified against the curriculum's
 * own manuscript-stated results (not just a textbook formula taken on
 * faith): `linearRegression([0,1,2,3],[31,35,41,49])` gives exactly
 * `{a:6,b:30}` (HF-MAT-C-13-04's own library-visitors example) and
 * `exponentialRegression([0,1,2,3,4],[100,121,143,174,208])` gives
 * `{a:1.200574…, b:100.131…}` (HF-MAT-C-13-05's own cell-count example,
 * matching its stated "a cirka 1,20057... b cirka 100,13" to the digit).
 */

/** Ordinary least-squares fit of y=a·x+b. Standard closed-form normal-
 * equations solution — exact for any finite, non-degenerate (not all x
 * equal) dataset, no iteration involved. */
export function linearRegression(xs: readonly number[], ys: readonly number[]): { a: number; b: number } {
  const n = xs.length;
  const sumX = xs.reduce((s, x) => s + x, 0);
  const sumY = ys.reduce((s, y) => s + y, 0);
  const sumXY = xs.reduce((s, x, i) => s + x * ys[i], 0);
  const sumXX = xs.reduce((s, x) => s + x * x, 0);
  const a = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
  const b = (sumY - a * sumX) / n;
  return { a, b };
}

/** Least-squares fit of y=b·a^x via the standard log-linearization: fit
 * a line to (x, ln(y)) — valid exactly when every y is positive, which a
 * caller must ensure (an exponential model is itself only meaningful for
 * positive y). Exponentiating the fitted line's own slope/intercept
 * recovers a/b. This is the SAME method a graphing calculator's own
 * "ExpReg" uses, not a from-scratch reinvention — confirmed by matching
 * the manuscript's own tool-stated result exactly (see module doc
 * comment above). */
export function exponentialRegression(xs: readonly number[], ys: readonly number[]): { a: number; b: number } {
  const lnYs = ys.map((y) => Math.log(y));
  const { a: slope, b: intercept } = linearRegression(xs, lnYs);
  return { a: Math.exp(slope), b: Math.exp(intercept) };
}

/** The sum of squared vertical deviations between observed ys and a
 * candidate model's own values at the same xs — the exact quantity
 * ordinary least-squares regression minimizes (HF-MAT-C-13-03's own
 * worked "1²+(−2)²+1²=6" calculation), independent of how the model's
 * own a/b were found. */
export function sumSquaredDeviations(xs: readonly number[], ys: readonly number[], modelAt: (x: number) => number): number {
  return xs.reduce((sum, x, i) => sum + (ys[i] - modelAt(x)) ** 2, 0);
}
