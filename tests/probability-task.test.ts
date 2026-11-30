import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeObservedFrequency,
  validateProbabilityAnswer,
  explainProbabilityStat,
  type ProbabilityTaskGivens,
} from "../src/lib/validation/probability-task";

// HF-MAT-C-22-10's own three illustrative examples: 10 flips -> 6 "plat"
// (0.6), 100 flips -> 53 (0.53), 1000 flips -> 506 (0.506) — plus its own
// "Prøv selv" self-check: 24 out of 80 (0.3).
function trialsWith(total: number, successes: number, successLabel: string, otherLabel: string): string[] {
  return Array.from({ length: total }, (_, i) => (i < successes ? successLabel : otherLabel));
}

void test("computeObservedFrequency: matches the lesson's own 10-flip example (6/10 = 0.6)", () => {
  assert.equal(computeObservedFrequency(trialsWith(10, 6, "T", "H"), "T"), 0.6);
});

void test("computeObservedFrequency: matches the lesson's own 100-flip example (53/100 = 0.53)", () => {
  assert.equal(computeObservedFrequency(trialsWith(100, 53, "T", "H"), "T"), 0.53);
});

void test("computeObservedFrequency: matches the lesson's own 1000-flip example (506/1000 = 0.506)", () => {
  assert.equal(computeObservedFrequency(trialsWith(1000, 506, "T", "H"), "T"), 0.506);
});

void test("computeObservedFrequency: matches the lesson's own self-check (24/80 = 0.3)", () => {
  assert.equal(computeObservedFrequency(trialsWith(80, 24, "T", "H"), "T"), 0.3);
});

void test("computeObservedFrequency: independent of trial order", () => {
  const shuffled = ["H", "T", "H", "T", "T", "H", "T", "H", "T", "T"]; // 6 T, 4 H
  assert.equal(computeObservedFrequency(shuffled, "T"), 0.6);
});

void test("validateProbabilityAnswer: theoretical probability is the stated model, not derived from trials", () => {
  const givens: ProbabilityTaskGivens = { trials: trialsWith(10, 6, "T", "H"), successLabel: "T", theoreticalProbability: 0.5 };
  assert.equal(validateProbabilityAnswer(givens, "theoretical", 0.5), true);
  // The observed frequency (0.6) is explicitly NOT the correct theoretical answer.
  assert.equal(validateProbabilityAnswer(givens, "theoretical", 0.6), false);
  assert.equal(validateProbabilityAnswer(givens, "frequency", 0.6), true);
  assert.equal(validateProbabilityAnswer(givens, "frequency", 0.5), false);
});

void test("validateProbabilityAnswer: never throws on malformed input", () => {
  const givens: ProbabilityTaskGivens = { trials: [], successLabel: "T", theoreticalProbability: 0.5 };
  assert.doesNotThrow(() => validateProbabilityAnswer(givens, "frequency", 0.5));
  assert.equal(validateProbabilityAnswer(givens, "frequency", 0.5), false);
  assert.equal(validateProbabilityAnswer({ trials: ["T"], successLabel: "T", theoreticalProbability: 0.5 }, "frequency", NaN), false);
});

void test("explainProbabilityStat: generated text matches the lesson's own 10-flip numbers", () => {
  const givens: ProbabilityTaskGivens = { trials: trialsWith(10, 6, "T", "H"), successLabel: "T", theoreticalProbability: 0.5 };
  assert.match(explainProbabilityStat(givens, "frequency", "plat"), /6 \/ 10 = 0\.6/);
  assert.match(explainProbabilityStat(givens, "theoretical", "plat"), /0\.5 \(50%\)/);
});
