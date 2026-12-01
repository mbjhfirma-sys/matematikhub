import { test } from "node:test";
import assert from "node:assert/strict";
import { intersectLines, evaluateLinear, xIntercept, linearRegression, evaluateExponential, pointWithinTolerance } from "../src/components/math-board/graph-math";

/**
 * The shared graph engine's pure mathematical core (directive G item 2:
 * "all graphical representations must derive from authoritative
 * mathematical models") — every function here is independently
 * recomputed against a known-correct value or property, not just a
 * round-trip through its own formula.
 */

void test("intersectLines: distinct slopes always produce exactly one intersection, satisfying BOTH line equations", () => {
  for (let a1 = -5; a1 <= 5; a1++) {
    for (let a2 = -5; a2 <= 5; a2++) {
      if (a1 === a2) continue;
      const b1 = 3;
      const b2 = -2;
      const result = intersectLines(a1, b1, a2, b2);
      assert.equal(result.kind, "unique");
      if (result.kind === "unique") {
        assert.ok(Math.abs(a1 * result.x + b1 - result.y) < 1e-9);
        assert.ok(Math.abs(a2 * result.x + b2 - result.y) < 1e-9);
      }
    }
  }
});

void test("intersectLines: matches the lesson manuscript's own worked example (2x+1=x+4 -> (3,7))", () => {
  const result = intersectLines(2, 1, 1, 4);
  assert.deepEqual(result, { kind: "unique", x: 3, y: 7 });
});

void test("intersectLines: equal slope, different intercept -> no solution (parallel, never crossing)", () => {
  assert.deepEqual(intersectLines(2, 1, 2, 5), { kind: "none" });
});

void test("intersectLines: equal slope, equal intercept -> infinitely many solutions (the same line)", () => {
  assert.deepEqual(intersectLines(2, 1, 2, 1), { kind: "infinite" });
});

void test("evaluateLinear: matches direct arithmetic for a range of values", () => {
  for (let a = -3; a <= 3; a++) {
    for (let b = -3; b <= 3; b++) {
      for (let x = -5; x <= 5; x++) {
        assert.equal(evaluateLinear(a, b, x), a * x + b);
      }
    }
  }
});

void test("xIntercept: the line truly passes through (xIntercept, 0), and is null only when a = 0", () => {
  assert.equal(xIntercept(0, 5), null);
  for (let a = -5; a <= 5; a++) {
    if (a === 0) continue;
    for (let b = -5; b <= 5; b++) {
      const x = xIntercept(a, b)!;
      assert.ok(Math.abs(a * x + b) < 1e-9);
    }
  }
});

void test("linearRegression: recovers the exact slope/intercept for points generated from a known line (zero noise)", () => {
  const points = [0, 1, 2, 3, 4].map((x) => ({ x, y: 3 * x + 7 }));
  const result = linearRegression(points);
  assert.ok(Math.abs(result.slope - 3) < 1e-9);
  assert.ok(Math.abs(result.intercept - 7) < 1e-9);
  assert.ok(Math.abs(result.r2 - 1) < 1e-9);
});

void test("linearRegression: R-squared is strictly between 0 and 1 for noisy-but-correlated data", () => {
  const points = [
    { x: 0, y: 1 },
    { x: 1, y: 2.2 },
    { x: 2, y: 3.9 },
    { x: 3, y: 6.1 },
    { x: 4, y: 7.8 },
  ];
  const result = linearRegression(points);
  assert.ok(result.r2 > 0 && result.r2 < 1);
  // Independently recompute R² a different way: 1 - (residual variance / total variance).
  const meanY = points.reduce((s, p) => s + p.y, 0) / points.length;
  const ssTot = points.reduce((s, p) => s + (p.y - meanY) ** 2, 0);
  const ssRes = points.reduce((s, p) => s + (p.y - (result.slope * p.x + result.intercept)) ** 2, 0);
  assert.ok(Math.abs(result.r2 - (1 - ssRes / ssTot)) < 1e-9);
});

void test("linearRegression: throws on fewer than 2 points or on a vertical (undefined-slope) set", () => {
  assert.throws(() => linearRegression([{ x: 0, y: 0 }]));
  assert.throws(() => linearRegression([{ x: 5, y: 1 }, { x: 5, y: 9 }]));
});

void test("evaluateExponential: matches direct Math.pow for growth and decay", () => {
  for (const factor of [0.5, 0.8, 1, 1.05, 2, 3]) {
    for (let x = 0; x <= 5; x++) {
      assert.ok(Math.abs(evaluateExponential(100, factor, x) - 100 * Math.pow(factor, x)) < 1e-9);
    }
  }
});

void test("pointWithinTolerance: accepts within tolerance on both axes, rejects outside either axis", () => {
  const expected = { x: 3, y: 7 };
  assert.equal(pointWithinTolerance({ x: 3.05, y: 6.95 }, expected, 0.1), true);
  assert.equal(pointWithinTolerance({ x: 3.2, y: 7 }, expected, 0.1), false);
  assert.equal(pointWithinTolerance({ x: 3, y: 7.2 }, expected, 0.1), false);
});
