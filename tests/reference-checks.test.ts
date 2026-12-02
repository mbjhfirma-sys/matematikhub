import { test } from "node:test";
import assert from "node:assert/strict";
import { verifyExpressionEquivalence, verifyEquationBySubstitution, verifyByRecomputation } from "../src/lib/exercise-generation/quality/reference-checks";

void test("verifyExpressionEquivalence: accepts a genuinely equivalent reduction, rejects a wrong one", () => {
  assert.equal(verifyExpressionEquivalence("2*x^2+5*x-3*x^2+x-4", "-1*x^2+6*x-4").ok, true);
  assert.equal(verifyExpressionEquivalence("2*x^2+5*x-3*x^2+x-4", "-1*x^2+6*x-5").ok, false, "off by one in the constant term must be caught");
});

void test("verifyEquationBySubstitution: accepts the true root, rejects a wrong one, by substitution alone", () => {
  assert.equal(verifyEquationBySubstitution("3x+5=20", "x", 5).ok, true);
  assert.equal(verifyEquationBySubstitution("3x+5=20", "x", 6).ok, false, "a plausible-looking but wrong root must be rejected");
  assert.equal(verifyEquationBySubstitution("not an equation", "x", 5).ok, false, "malformed equation strings must not crash or silently pass");
});

void test("verifyByRecomputation: accepts within tolerance, rejects a deliberately wrong independent recomputation", () => {
  assert.equal(verifyByRecomputation(12, 12.0000001, 1e-3, "test").ok, true);
  assert.equal(verifyByRecomputation(12, 13, 1e-3, "test").ok, false, "a genuinely different recomputed value must be rejected, not waved through");
  assert.equal(verifyByRecomputation(12, NaN, 1e-3, "test").ok, false, "a non-finite recomputation must never grade as ok");
});
