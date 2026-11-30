/**
 * Centralized seeded random number generation for exercise generators
 * (master prompt §20/§21: "reproducible generation seed", "implement seeded
 * mathematical exercise generation... do not scatter uncontrolled random
 * number generation throughout the application").
 *
 * Every exercise family must draw all of its randomness through a Rng
 * created here, never through a bare `Math.random()` call — that is the
 * real, confirmed gap in `src/lib/practice/generate.ts`'s existing
 * generators (they call `Math.random()` directly, so the same inputs never
 * reproduce the same question). This module is not a rewrite of that
 * system — it is the shared foundation the new exercise-family
 * architecture uses instead, starting with triangle-task.
 */

export type Rng = () => number; // a float in [0, 1), like Math.random()

/** Deterministic string -> 32-bit integer (FNV-1a) so a human-readable
 * seed string (e.g. "triangle-task.sin.right-triangle.v1:HF-MAT-C-17-07:3")
 * can be used directly instead of requiring callers to manage raw numbers. */
export function hashSeed(input: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return hash >>> 0;
}

/**
 * mulberry32 — a small, fast PRNG with good-enough statistical quality for
 * generating pedagogical parameters (not a cryptographic requirement).
 * Same seed in -> same sequence of draws out, every time, which is the
 * entire point: family ID + generator version + seed must always
 * reproduce the same exercise instance.
 */
export function createRng(seed: number | string): Rng {
  let state = typeof seed === "string" ? hashSeed(seed) : seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Integer in [min, max], inclusive on both ends. */
export function randInt(rng: Rng, min: number, max: number): number {
  return Math.floor(rng() * (max - min + 1)) + min;
}

/** Picks one element uniformly at random — kept generic (not just numbers)
 * since several families (angle choices, scenario flavors) draw from a
 * fixed list of pedagogically "nice" values rather than a numeric range. */
export function pick<T>(rng: Rng, items: readonly T[]): T {
  if (items.length === 0) throw new Error("pick: items must be non-empty");
  return items[Math.floor(rng() * items.length)];
}
