import { createHash } from "node:crypto";
import { createRng } from "./rng";
import { getLessonContext } from "./lesson-contexts";
import { gradeAnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { gradeExactFraction } from "@/lib/math/fraction";
import type { ExerciseFamilyDefinition } from "./types";

/**
 * Deterministic fingerprint of what a family would actually generate —
 * the fix for "verify that content changes trigger re-review" (the
 * educational-quality audit's own flagged gap, and this directive's own
 * explicit ask): `generatorVersion` alone only resets review when a human
 * remembers to bump it. This pass's own `power-meaning.evaluate.v1` and
 * `power-exponents.zero-negative.v1` explanation rewrites are a real
 * example of exactly the gap — neither bumped its version, because
 * neither changed the mathematics or the answer key, only what's shown.
 * A content hash catches that kind of change mechanically instead of
 * relying on judgment calls about whether a change was "big enough" to
 * warrant a version bump.
 *
 * Fixed seeds (not random) so the SAME family version always produces
 * the SAME hash — the point is detecting when the family's own code
 * changed, not introducing fresh randomness on every check.
 *
 * Covers more than just the family's own generator/prompt/explanation/
 * hints functions (the user's own explicit ask, this pass):
 *
 * - The full lesson-context record, since a change there is relevant to
 *   what was reviewed even on the (common, today) case where a family's
 *   own `generateParams` doesn't read it.
 * - The shared validators (`gradeAnswerField`, `gradeExactFraction`) and a
 *   family's own optional `buildMisconceptionFeedbackDa` hook — hashed by
 *   SOURCE TEXT (`.toString()`), not by probing a few generic wrong
 *   values. A first version of this tried probing with fixed values like
 *   "0"/"999" and MISSED a real change: `buildMisconceptionFeedbackDa`'s
 *   whole point is firing only for a SPECIFIC, derived "likely mistake"
 *   value that content-hash.ts has no generic way to guess (it's computed
 *   from the family's own params, e.g. order-of-operations.evaluate.v1's
 *   "(a+b)·c" common mistake) — removing the hook entirely left the
 *   fixed-probe outputs identically `undefined` either way, so the hash
 *   never moved. Source-hashing has no such blind spot: ANY edit to
 *   either validator or the hook changes its text, unconditionally.
 *
 * `generateParams`/`buildPromptDa`/`buildExplanationDa`/`buildHintsDa`/
 * `buildAnswerKey` stay output-probed (not source-hashed) deliberately —
 * they're ALWAYS invoked, so their actual output already reflects any
 * transitively-called helper (e.g. `formatExpandedForm`) changing too,
 * which source-hashing just these functions' own text would miss.
 *
 * Fixed seeds (not random) so the SAME family version always produces
 * the SAME hash — the point is detecting when the family's own code
 * changed, not introducing fresh randomness on every check.
 */
const FIXED_PROBE_SEEDS = ["content-hash-probe-1", "content-hash-probe-2", "content-hash-probe-3"] as const;

// This now runs on every "is this family approved?" check — i.e. every
// real lesson page load once a family is actually approved, not just in
// the Studio. The hash is a pure function of the family's own CODE, which
// can only change via a redeploy (a new process) — module-level caching
// by (familyId, generatorVersion) is exactly `getManuscriptManifest()`'s
// own "re-computing this on every request would be pure waste" reasoning.
const cache = new Map<string, string>();

export function computeFamilyContentHash(family: ExerciseFamilyDefinition<unknown, unknown>): string {
  const cacheKey = `${family.familyId}:${family.generatorVersion}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const context = getLessonContext(family.supportedLessonCodes[0]);
  const hash = createHash("sha256");
  hash.update(JSON.stringify(context));
  hash.update(gradeAnswerField.toString());
  hash.update(gradeExactFraction.toString());
  hash.update(family.buildMisconceptionFeedbackDa?.toString() ?? "no-misconception-hook");
  for (const seed of FIXED_PROBE_SEEDS) {
    const rng = createRng(`${family.familyId}:${family.generatorVersion}:content-hash:${seed}`);
    const params = family.generateParams(rng, context);
    hash.update(
      JSON.stringify({
        params,
        prompt: family.buildPromptDa(params),
        explanation: family.buildExplanationDa(params),
        hints: family.buildHintsDa(params),
        answerKey: family.buildAnswerKey(params),
      }),
    );
  }
  const digest = hash.digest("hex");
  cache.set(cacheKey, digest);
  return digest;
}

/**
 * Test-only. A real family can only ever be registered once per process
 * (`registerFamily` throws on a duplicate id), so "the same familyId+
 * generatorVersion behaves differently" can only happen across a redeploy
 * — a fresh process, with a naturally empty cache. Simulating that exact
 * scenario within a single test process needs a way to bypass the cache
 * that production code never calls.
 */
export function _clearContentHashCacheForTests(): void {
  cache.clear();
}
