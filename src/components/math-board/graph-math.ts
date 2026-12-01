/**
 * The pure, DB-free, JSXGraph-free mathematical core behind Mathhub's
 * shared graph engine (master prompt's own "all graphical representations
 * must derive from authoritative mathematical models" — this file IS that
 * authoritative model; `graph-helpers.ts` only ever draws what these
 * functions compute, never invents its own numbers). Kept separate from
 * `graph-helpers.ts` (which touches the DOM-dependent JSXGraph board) so
 * every one of these has a real, independent unit test.
 */

export type LineIntersection = { kind: "unique"; x: number; y: number } | { kind: "none" } | { kind: "infinite" };

/** Intersection of y = a1*x + b1 and y = a2*x + b2 — the same three cases
 * HF-MAT-C-05-11's own manuscript teaches: one crossing point, parallel
 * (no solution), or identical (infinitely many). */
export function intersectLines(a1: number, b1: number, a2: number, b2: number): LineIntersection {
  if (a1 === a2) {
    return b1 === b2 ? { kind: "infinite" } : { kind: "none" };
  }
  const x = (b2 - b1) / (a1 - a2);
  const y = a1 * x + b1;
  return { kind: "unique", x, y };
}

export function evaluateLinear(a: number, b: number, x: number): number {
  return a * x + b;
}

/** The y-intercept of y = a*x + b is always (0, b); the x-intercept
 * exists only when a != 0, at x = -b/a. */
export function xIntercept(a: number, b: number): number | null {
  if (a === 0) return null;
  return -b / a;
}

export type RegressionResult = { slope: number; intercept: number; r2: number };

/** Ordinary least-squares linear regression — the exact method behind
 * HF-MAT-C-13 ("Regression og matematisk modellering"). Returns the
 * line that minimizes squared vertical distance to every point, plus
 * R² (the fraction of the y-variance the line explains: 1 for a perfect
 * fit, 0 for a horizontal line at the mean). Throws on fewer than 2
 * points or on points that share a single x (undefined slope) — callers
 * generating exercise data must guarantee neither case, same discipline
 * as every other family's `validateParams`. */
export function linearRegression(points: readonly { x: number; y: number }[]): RegressionResult {
  if (points.length < 2) throw new Error("linearRegression: need at least 2 points");
  const n = points.length;
  const sumX = points.reduce((s, p) => s + p.x, 0);
  const sumY = points.reduce((s, p) => s + p.y, 0);
  const meanX = sumX / n;
  const meanY = sumY / n;
  const sxy = points.reduce((s, p) => s + (p.x - meanX) * (p.y - meanY), 0);
  const sxx = points.reduce((s, p) => s + (p.x - meanX) ** 2, 0);
  if (sxx === 0) throw new Error("linearRegression: all points share the same x — slope is undefined");
  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const ssTot = points.reduce((s, p) => s + (p.y - meanY) ** 2, 0);
  const ssRes = points.reduce((s, p) => s + (p.y - (slope * p.x + intercept)) ** 2, 0);
  const r2 = ssTot === 0 ? 1 : 1 - ssRes / ssTot;
  return { slope, intercept, r2 };
}

/** y = startValue * growthFactor^x — the shared model behind HF-MAT-C-11
 * ("Eksponentielle funktioner"), growth for growthFactor > 1, decay for
 * 0 < growthFactor < 1. */
export function evaluateExponential(startValue: number, growthFactor: number, x: number): number {
  return startValue * Math.pow(growthFactor, x);
}

/** A point (x, value) is within `tolerance` of the expected (x, y) —
 * the shared graph-based answer check (master prompt's "graph-based
 * answer validation"): used wherever a student places or reads off a
 * point rather than typing a number directly. */
export function pointWithinTolerance(actual: { x: number; y: number }, expected: { x: number; y: number }, tolerance: number): boolean {
  return Math.abs(actual.x - expected.x) <= tolerance && Math.abs(actual.y - expected.y) <= tolerance;
}
