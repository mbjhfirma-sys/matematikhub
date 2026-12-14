import { test } from "node:test";
import assert from "node:assert/strict";
import { registerAllFamilies } from "../src/lib/exercise-generation/families/index";
import { getFamily } from "../src/lib/exercise-generation/registry";
import { getLessonContext } from "../src/lib/exercise-generation/lesson-contexts";
import { computeFamilyContentHash, _clearContentHashCacheForTests } from "../src/lib/exercise-generation/content-hash";

registerAllFamilies();

/**
 * This mechanism exists to catch exactly what happened earlier in this
 * very pass: `power-meaning.evaluate.v1` and `power-exponents.zero-
 * negative.v1` both had their `buildExplanationDa` rewritten without
 * bumping `generatorVersion`, because the change didn't touch the
 * mathematics or the answer key — only what's shown. A human can
 * reasonably judge that doesn't need a version bump; this hash exists so
 * that judgment call doesn't silently mean "no re-review happens."
 */

void test("computeFamilyContentHash: deterministic for the same family, every call — not just an artifact of the cache", () => {
  const family = getFamily("number-sets.classify.v1");
  const a = computeFamilyContentHash(family);
  _clearContentHashCacheForTests();
  const b = computeFamilyContentHash(family);
  assert.equal(a, b);
  assert.match(a, /^[0-9a-f]{64}$/);
});

void test("computeFamilyContentHash: two different real families never collide", () => {
  const hashes = new Set<string>();
  for (const familyId of ["number-sets.classify.v1", "fraction-meaning.visualize.v1", "power-meaning.evaluate.v1", "algebra-expand.distribute.v1"]) {
    hashes.add(computeFamilyContentHash(getFamily(familyId)));
  }
  assert.equal(hashes.size, 4);
});

void test("computeFamilyContentHash: changes when the family's own prompt/explanation logic changes, with the version held fixed", () => {
  // Simulates exactly this pass's own power-meaning/power-exponents fix:
  // same familyId, same generatorVersion, different buildExplanationDa.
  const base = getFamily("power-meaning.evaluate.v1");
  const before = computeFamilyContentHash(base);
  _clearContentHashCacheForTests(); // see this function's own comment: real staleness only spans a redeploy (a fresh, uncached process)
  const changed = { ...base, buildExplanationDa: () => "a deliberately different explanation, nothing else touched" };
  const after = computeFamilyContentHash(changed);
  assert.notEqual(before, after, "changing only the explanation text must change the content hash even though nothing else did");
  // `changed` shares `base`'s own cache key (familyId:generatorVersion) —
  // clear again so this synthetic variant's hash never leaks into a LATER
  // test's lookup of the real, registered family under that same key.
  _clearContentHashCacheForTests();
});

test("computeFamilyContentHash: a different lesson context changes the hash even when generateParams never reads it (the common case today)", () => {
  // Both real contexts exist and genuinely differ; the family object
  // itself (generateParams/buildPromptDa/etc.) is held completely fixed —
  // only which lesson's context it's reviewed against changes.
  const base = getFamily("number-sets.classify.v1");
  const underOneContext = computeFamilyContentHash(base);
  _clearContentHashCacheForTests();
  const pointedAtADifferentLesson = { ...base, supportedLessonCodes: ["HF-MAT-C-01-02"] };
  const underAnotherContext = computeFamilyContentHash(pointedAtADifferentLesson);
  assert.notEqual(underOneContext, underAnotherContext, "the lesson context is part of what was reviewed and must affect the hash");
  assert.notEqual(
    JSON.stringify(getLessonContext("HF-MAT-C-01-01")),
    JSON.stringify(getLessonContext("HF-MAT-C-01-02")),
    "sanity check: these two real contexts must actually differ for this test to mean anything",
  );
  // `pointedAtADifferentLesson` shares `base`'s own cache key — clear
  // again so this synthetic variant's hash never leaks into a LATER
  // test's lookup of the real, registered family under that same key.
  _clearContentHashCacheForTests();
});

test("computeFamilyContentHash: a misconception-feedback hook being added or removed changes the hash (catches a shared-validator-shaped change, not just the family's own text)", () => {
  // order-of-operations.evaluate.v1 is the one real family with a hook
  // today — remove it and confirm the hash moves, proving the probed
  // grading/misconception BEHAVIOR is really part of what's hashed, not
  // just the family's own static prompt/explanation/hint strings.
  const withHook = getFamily("order-of-operations.evaluate.v1");
  const hashWithHook = computeFamilyContentHash(withHook);
  _clearContentHashCacheForTests();
  const withoutHook = { ...withHook, buildMisconceptionFeedbackDa: undefined };
  const hashWithoutHook = computeFamilyContentHash(withoutHook);
  assert.notEqual(hashWithHook, hashWithoutHook);
  // `withoutHook` shares `withHook`'s own cache key — clear again so this
  // synthetic variant's hash never leaks into a LATER test's lookup of
  // the real, registered family under that same key (confirmed: this is
  // exactly what made the pinned regression test below flaky against
  // test execution order before this cleanup was added).
  _clearContentHashCacheForTests();
});

/**
 * Release-safety correction (independent review, 2026-12-14): adding the
 * `contentFingerprintExtra` hook (commit `8a45f58`) introduced a real
 * regression — `hash.update(family.contentFingerprintExtra?.() ?? "no-
 * extra-fingerprint")` called `hash.update` with that fallback string for
 * EVERY family lacking the hook, i.e. every family that existed before it
 * did. `hash.update` is sequential over its own input bytes: adding that
 * call at all changes the digest versus before the hook existed, even
 * though the fallback string is identical across every such family —
 * which would have silently flipped every pre-existing `approved` family
 * to `stale` the moment this shipped. These two pinned values were
 * captured by actually computing `computeFamilyContentHash` for these
 * exact two families at commit `2b0ba27` (the last commit before the hook
 * was introduced) in the same execution environment (a real git worktree
 * checkout, not a re-derivation) — a family without the hook must keep
 * hashing to EXACTLY this value, forever, regardless of what hook any
 * OTHER family in the codebase defines.
 */
void test("computeFamilyContentHash: a family without contentFingerprintExtra pins to its exact pre-existing (commit 2b0ba27) hash value — release-safety regression", () => {
  const numberSets = getFamily("number-sets.classify.v1");
  assert.equal(numberSets.contentFingerprintExtra, undefined, "sanity check: this family genuinely has no hook");
  assert.equal(computeFamilyContentHash(numberSets), "dcefbd89c4c58439405caa20bf3a5e58d461cc6d1091a9785352d323569f02c9");

  const orderOfOperations = getFamily("order-of-operations.evaluate.v1");
  assert.equal(orderOfOperations.contentFingerprintExtra, undefined, "sanity check: this family genuinely has no hook either");
  assert.equal(computeFamilyContentHash(orderOfOperations), "6a87c5eb95d7c7e4202fa33ea5f9f3bdcf4a8feefb4a185ebae4c69f70cfa4b2");
});
