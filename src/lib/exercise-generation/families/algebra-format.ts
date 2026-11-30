/**
 * Shared term-formatting helpers for the HF-MAT-C-04 (algebra) families —
 * every one of them needs to render a signed polynomial term or a signed
 * constant the same Danish way (no leading "+", proper "−" not a hyphen),
 * so this lives once rather than once per family file.
 */

/** A signed constant appended after an existing term, e.g. "+3" or "−5" —
 * omits the term entirely when value is 0. */
export function formatSignedTerm(value: number): string {
  if (value === 0) return "";
  return value > 0 ? `+${value}` : `−${Math.abs(value)}`;
}

/** The same signed rendering, but for the FIRST term in an expression —
 * no "+" prefix when positive. */
export function formatLeadingTerm(value: number): string {
  return value < 0 ? `−${Math.abs(value)}` : `${value}`;
}

/** A coefficient directly in front of a variable (x, x^2, …) never shows
 * a literal "1" — "x", not "1x"; "−x", not "−1x" — matching ordinary
 * mathematical convention. `leading` controls whether a "+" prefix is
 * shown for a positive, non-unit coefficient (the first term in an
 * expression never gets one). */
export function formatVariableCoefficient(coefficient: number, leading: boolean): string {
  const magnitude = Math.abs(coefficient);
  const sign = coefficient < 0 ? "−" : leading ? "" : "+";
  const digits = magnitude === 1 ? "" : `${magnitude}`;
  return `${sign}${digits}`;
}

/** Renders `quadratic·x^2 + linear·x + constant` in lowest-noise form,
 * omitting any zero term (including the degenerate "0" result if every
 * coefficient is 0, which no generator in this chapter should ever
 * produce — callers validate that separately). Compute-engine-parseable
 * as plain text (no LaTeX braces needed for a single-digit exponent). */
export function formatPolynomial(quadratic: number, linear: number, constant: number): string {
  const parts: string[] = [];
  if (quadratic !== 0) parts.push(`${formatVariableCoefficient(quadratic, parts.length === 0)}x^2`);
  if (linear !== 0) parts.push(`${formatVariableCoefficient(linear, parts.length === 0)}x`);
  if (constant !== 0) parts.push(parts.length === 0 ? `${formatLeadingTerm(constant)}` : formatSignedTerm(constant));
  return parts.length > 0 ? parts.join("") : "0";
}
