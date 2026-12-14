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
/**
 * Widened from 3 to 8 (remaining-critical-corrections directive §1,
 * discovered while reviewing power-exponents.zero-negative.v1): probing
 * only 3 fixed seeds has a real, confirmed blind spot — a genuine edit to
 * a conditional branch (negative base AND exponent exactly 0, a 1-in-10
 * draw for that family) left the hash byte-for-byte unchanged because
 * none of the 3 probes happened to land on that branch. More probes
 * narrows (does not eliminate — this remains fundamentally probabilistic
 * for any branch-conditional change) the chance of missing a real edit.
 * `boundaryParams()` probing below closes the gap for any family that
 * declares its own known-risky edge cases directly, which is the more
 * reliable fix where it's available.
 */
const FIXED_PROBE_SEEDS = [
  "content-hash-probe-1",
  "content-hash-probe-2",
  "content-hash-probe-3",
  "content-hash-probe-4",
  "content-hash-probe-5",
  "content-hash-probe-6",
  "content-hash-probe-7",
  "content-hash-probe-8",
] as const;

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
  // Release-safety correction (independent review, 2026-12-14): a bare
  // `?? "no-extra-fingerprint"` fallback still calls `hash.update` with
  // that constant string for EVERY family lacking this hook — i.e.
  // every family that existed before it did. `hash.update` is sequential
  // over its input bytes, so adding that call at all changes the digest
  // versus before this hook existed, even though the fallback string is
  // identical across every such family — silently invalidating every
  // pre-existing approval the moment this shipped (confirmed: computing
  // the hash with vs. without this line, for the same family, produces
  // two different digests). Only call `hash.update` when a family
  // actually defines the hook, so a family without one hashes BYTE-FOR-
  // BYTE identically to before this field existed.
  if (family.contentFingerprintExtra) hash.update(family.contentFingerprintExtra());
  const probeOne = (params: unknown) =>
    hash.update(
      JSON.stringify({
        params,
        prompt: family.buildPromptDa(params),
        explanation: family.buildExplanationDa(params),
        hints: family.buildHintsDa(params),
        answerKey: family.buildAnswerKey(params),
      }),
    );
  for (const seed of FIXED_PROBE_SEEDS) {
    const rng = createRng(`${family.familyId}:${family.generatorVersion}:content-hash:${seed}`);
    probeOne(family.generateParams(rng, context));
  }
  // A family's own deliberately-constructed edge cases (types.ts's
  // boundaryParams) are exactly the inputs most likely to traverse a
  // rare conditional branch — probing them closes this hash's blind spot
  // far more reliably than adding more random seeds ever could, for any
  // family that declares them.
  for (const params of family.boundaryParams?.() ?? []) probeOne(params);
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
