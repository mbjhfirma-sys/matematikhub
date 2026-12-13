import { test } from "node:test";
import assert from "node:assert/strict";
import { isGradedServerBlockType } from "../src/lib/lessons/graded-block-types";

void test("isGradedServerBlockType: true for types with their own dedicated grading action", () => {
  assert.equal(isGradedServerBlockType("knowledge_check"), true);
  assert.equal(isGradedServerBlockType("quiz_set"), true);
  assert.equal(isGradedServerBlockType("interactive_exercise"), true);
});

void test("isGradedServerBlockType: false for ungraded step types", () => {
  assert.equal(isGradedServerBlockType("text_explanation"), false);
  assert.equal(isGradedServerBlockType("video"), false);
  assert.equal(isGradedServerBlockType("worked_example"), false);
  assert.equal(isGradedServerBlockType("definition"), false);
  assert.equal(isGradedServerBlockType("summary"), false);
  assert.equal(isGradedServerBlockType("interactive_explore"), false);
});
