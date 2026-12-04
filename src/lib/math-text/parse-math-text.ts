/**
 * MATHHUB — PLATFORM-WIDE MATHEMATICAL RENDERING OPTIMIZATION directive:
 * a small, deterministic, conservative recognizer for mathematical
 * notation embedded in otherwise-plain Danish exercise text, reused by
 * one shared `<MathText>` component rather than parsed or rendered
 * per-feature.
 *
 * Scope, deliberately narrow: today's real, visible defect is caret
 * exponent notation ("5^2", "(-5)^-3", "a^n", "x^{2}") leaking the
 * literal source-code `^` operator into student-facing text — several
 * exercise-generation families (power-exponents.ts, power-meaning.ts,
 * algebra-expand.ts) build it this way. "^" never occurs in ordinary
 * Danish prose, so a match is always safe to convert into a real
 * superscript; anything that doesn't match this exact shape (fractions
 * written as "a/b", units, dates, prose) is left completely untouched —
 * the directive's own explicit warning against blindly converting
 * ambiguous slash expressions, parentheses or natural-language text
 * applies most directly to fractions, which this module deliberately
 * does NOT attempt to parse out of free text for that reason (a bare
 * "1/2" in running Danish prose is genuinely ambiguous with a short-form
 * date — see the implementation ledger for the full reasoning).
 */

export type MathTextSegment = { type: "text"; value: string } | { type: "exponent"; base: string; exponent: string };

const NUM = "-?\\d+";
// Non-empty on purpose — "()" or "{}" must never match as an exponent.
const PAREN_GROUP = "\\([^()]+\\)";
const BRACE_GROUP = "\\{[^{}]+\\}";
const BASE_TOKEN = `(?:[a-zA-Z]|${PAREN_GROUP}|${NUM})`;
const EXPONENT_TOKEN = `(?:[a-zA-Z]|${PAREN_GROUP}|${BRACE_GROUP}|${NUM})`;
const EXPONENT_PATTERN = new RegExp(`(${BASE_TOKEN})\\^(${EXPONENT_TOKEN})`, "g");

export function parseMathText(text: string): MathTextSegment[] {
  const segments: MathTextSegment[] = [];
  let lastIndex = 0;
  for (const match of text.matchAll(EXPONENT_PATTERN)) {
    const index = match.index ?? 0;
    if (index > lastIndex) segments.push({ type: "text", value: text.slice(lastIndex, index) });
    segments.push({ type: "exponent", base: match[1], exponent: match[2] });
    lastIndex = index + match[0].length;
  }
  if (lastIndex < text.length) segments.push({ type: "text", value: text.slice(lastIndex) });
  if (segments.length === 0) segments.push({ type: "text", value: text });
  return segments;
}

/**
 * Cosmetic only, and only ever applied to an already-matched exponent
 * token (never to free text): strips one layer of grouping parens/braces
 * — redundant once the content is visually grouped by superscript
 * position/size — and renders a leading ASCII hyphen as a proper Unicode
 * minus. Deliberately does NOT touch the base: `(-5)` vs `-5` immediately
 * before a `^` is a real mathematical distinction in this curriculum
 * (power-meaning.v1's own point is exactly that `(−3)^2` and `−3^2`
 * differ), not a formatting artifact to clean up.
 */
export function formatExponentForDisplay(exponent: string): string {
  const stripped =
    (exponent.startsWith("(") && exponent.endsWith(")")) || (exponent.startsWith("{") && exponent.endsWith("}"))
      ? exponent.slice(1, -1)
      : exponent;
  return stripped.startsWith("-") ? `−${stripped.slice(1)}` : stripped;
}
