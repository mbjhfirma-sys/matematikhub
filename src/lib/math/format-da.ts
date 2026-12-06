/**
 * Danish decimal notation uses a comma, never a dot — JS's default number
 * stringification always uses a dot, so any rounded number interpolated
 * directly into Da-suffixed text (`explanationDa`, `promptDa`, `hintsDa`)
 * silently leaks the wrong decimal separator unless passed through this
 * first. Caught by the autonomous QA directive's AI educational review
 * (triangle-task's worked solution rendering "0.643" instead of "0,643"),
 * which is explicitly told to check notation and caught exactly this.
 *
 * Also normalizes a negative value's leading ASCII hyphen-minus ("-") to
 * the proper Unicode minus sign ("−", U+2212) — found by direct reading
 * (chapter 19's outlier-bound explanations, the first in this codebase
 * to genuinely format a negative number) mixing JS's own "-15" with this
 * same text's own hand-typed "−" for subtraction/negation elsewhere in
 * the same sentence. Display-only: nothing downstream re-parses this
 * string as a number, so the substitution is safe.
 *
 * Callers are expected to have already rounded `value` to the precision
 * they want to display (e.g. `Math.round(x * 1000) / 1000`) — this only
 * fixes the separator and sign glyph, it does not round. A no-op for
 * non-negative integers.
 */
export function formatNumberDa(value: number): string {
  return String(value).replace(".", ",").replace("-", "−");
}
