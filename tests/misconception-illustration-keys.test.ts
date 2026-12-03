import { test } from "node:test";
import assert from "node:assert/strict";
import { MISCONCEPTION_ILLUSTRATION_FAMILY_IDS } from "../src/lib/exercise-generation/misconception-illustration-keys";
import { REMEDIATION_ILLUSTRATIONS } from "../src/components/lessons/remediation-illustrations";

/**
 * Guards against the two lists drifting apart — `misconception-
 * illustration-keys.ts` exists specifically because a Server Component
 * can't read `Object.keys(REMEDIATION_ILLUSTRATIONS)` directly (that file
 * has its own "use client" directive, which turns every one of its
 * exports into an opaque client reference when imported from server
 * code — confirmed by a real browser run of the Visualization Studio
 * page showing 0 misconception cards instead of the real 8 before this
 * plain list existed). This test runs outside Next's RSC bundler (plain
 * `node --test` via `tsx`), so it sees the real object and can check the
 * plain list still names exactly its keys.
 */
void test("MISCONCEPTION_ILLUSTRATION_FAMILY_IDS names exactly the keys of REMEDIATION_ILLUSTRATIONS, nothing more or less", () => {
  const actual = new Set(Object.keys(REMEDIATION_ILLUSTRATIONS));
  const declared = new Set(MISCONCEPTION_ILLUSTRATION_FAMILY_IDS);
  assert.deepEqual(declared, actual);
});
