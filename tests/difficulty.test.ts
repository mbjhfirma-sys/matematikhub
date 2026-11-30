import { test } from "node:test";
import assert from "node:assert/strict";
import { scoreToBand } from "@/lib/practice/difficulty";

void test("scoreToBand maps the 1-5 year+level score to a band", () => {
  assert.equal(scoreToBand(1), "foundation");
  assert.equal(scoreToBand(2), "foundation");
  assert.equal(scoreToBand(3), "core");
  assert.equal(scoreToBand(4), "advanced");
  assert.equal(scoreToBand(5), "advanced");
});
