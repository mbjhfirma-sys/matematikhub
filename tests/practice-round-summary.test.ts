import { test } from "node:test";
import assert from "node:assert/strict";
import { summarizePracticeRoundInstances } from "../src/lib/lessons/practice-round-summary";

function instance(opts: { isComplete: boolean; hintUsed?: boolean; wrongAttempts?: number }) {
  return {
    isComplete: opts.isComplete,
    hintUsed: opts.hintUsed ?? false,
    studentState: opts.wrongAttempts != null ? { wrongAttempts: opts.wrongAttempts } : {},
  };
}

void test("summarizePracticeRoundInstances: counts a clean correct answer as first-try", () => {
  const summary = summarizePracticeRoundInstances([instance({ isComplete: true })]);
  assert.deepEqual(summary, { completedCount: 1, firstTryCount: 1, retriedCount: 0, assistedCount: 0 });
});

void test("summarizePracticeRoundInstances: a completed instance with prior wrong attempts counts as retried", () => {
  const summary = summarizePracticeRoundInstances([instance({ isComplete: true, wrongAttempts: 2 })]);
  assert.deepEqual(summary, { completedCount: 1, firstTryCount: 0, retriedCount: 1, assistedCount: 0 });
});

void test("summarizePracticeRoundInstances: a hint-assisted completion counts as assisted, even with wrong attempts", () => {
  const summary = summarizePracticeRoundInstances([instance({ isComplete: true, hintUsed: true, wrongAttempts: 1 })]);
  assert.deepEqual(summary, { completedCount: 1, firstTryCount: 0, retriedCount: 0, assistedCount: 1 });
});

void test("summarizePracticeRoundInstances: an incomplete (still-active) instance is excluded entirely", () => {
  const summary = summarizePracticeRoundInstances([instance({ isComplete: false }), instance({ isComplete: true })]);
  assert.deepEqual(summary, { completedCount: 1, firstTryCount: 1, retriedCount: 0, assistedCount: 0 });
});

void test("summarizePracticeRoundInstances: an empty round summarizes to all zeros", () => {
  assert.deepEqual(summarizePracticeRoundInstances([]), { completedCount: 0, firstTryCount: 0, retriedCount: 0, assistedCount: 0 });
});
