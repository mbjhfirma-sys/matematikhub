/**
 * Shared Danish-locale formatting for the percentage/interest families
 * (chapters 07 "Procentregning" and 08 "Rentesregning") — every one of
 * these families displays kroner amounts with a comma decimal separator,
 * so this is genuine shared logic across ~20 families, not a premature
 * abstraction for a single caller.
 */

/** Formats a kr. amount with a comma decimal separator and exactly 2
 * decimals when the value is not a whole number, 0 decimals otherwise —
 * matching how the manuscripts themselves write amounts ("450 kr.",
 * "520,20 kr."). `value` must already be rounded to at most 2 decimals by
 * the caller (exact integer-cents arithmetic) — this only formats. */
export function formatKr(value: number): string {
  const rounded = Math.round(value * 100) / 100;
  const isWhole = Math.abs(rounded - Math.round(rounded)) < 1e-9;
  return isWhole ? `${Math.round(rounded)} kr.` : rounded.toFixed(2).replace(".", ",") + " kr.";
}
