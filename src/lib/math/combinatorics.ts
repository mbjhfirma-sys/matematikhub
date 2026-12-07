/**
 * Shared combinatorics primitives — factorial, ordered arrangements
 * (permutations) and K(n,r) (combinations), plus a Pascal's-triangle row
 * builder. Built once, here, as a reusable capability per the "MATHHUB —
 * FUTURE CURRICULUM READINESS" directive: binomial-distribution and other
 * future probability content (Math B/A, not yet authored) will need the
 * exact same K(n,r) primitive this chapter's own families use, not a
 * re-derivation.
 *
 * Kept to the small n this codebase's own generation ranges ever use
 * (n ≤ ~15) so every result stays an exact integer well within
 * Number.MAX_SAFE_INTEGER — these are not general-purpose bignum routines.
 */

export function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) throw new Error(`factorial: n must be a non-negative integer, got ${n}`);
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

/** Ordered arrangements of r distinct elements chosen from n: n!/(n−r)!,
 * computed directly as a product of r descending factors rather than via
 * factorial(n)/factorial(n−r), so it stays exact for n beyond where n!
 * itself would still be safe. */
export function permutations(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  let result = 1;
  for (let i = 0; i < r; i++) result *= n - i;
  return result;
}

/** K(n,r) = n!/(r!·(n−r)!) — the standard multiplicative-shortcut
 * computation (iteratively multiply by (n−k+i) and divide by i), not
 * factorial(n)/(factorial(r)·factorial(n−r)), so this stays exact and
 * efficient for n well beyond where n! itself would still be
 * representable. Symmetric in r and n−r by construction. */
export function combinations(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  const k = Math.min(r, n - r);
  let result = 1;
  for (let i = 1; i <= k; i++) result = (result * (n - k + i)) / i;
  return Math.round(result);
}

/** Row n of Pascal's triangle: [K(n,0), K(n,1), …, K(n,n)]. */
export function pascalRow(n: number): number[] {
  return Array.from({ length: n + 1 }, (_, r) => combinations(n, r));
}
