/**
 * Danish decimal notation uses a comma, never a dot — JS's default number
 * stringification always uses a dot, so any rounded number interpolated
 * directly into Da-suffixed text (`explanationDa`, `promptDa`, `hintsDa`)
 * silently leaks the wrong decimal separator unless passed through this
 * first. Caught by the autonomous QA directive's AI educational review
 * (triangle-task's worked solution rendering "0.643" instead of "0,643"),
 * which is explicitly told to check notation and caught exactly this.
 *
 * Callers are expected to have already rounded `value` to the precision
 * they want to display (e.g. `Math.round(x * 1000) / 1000`) — this only
 * fixes the separator, it does not round. A no-op for integers.
 */
export function formatNumberDa(value: number): string {
  return String(value).replace(".", ",");
}
