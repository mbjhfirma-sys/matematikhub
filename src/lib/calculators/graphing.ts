/**
 * Unlike the other calculators, graphing is inherently visual — it reuses
 * the GeoGebraApplet from the quiz system (Phase 4) rather than a separate
 * plotting library. This just builds the setup command from the user's
 * function expression.
 */
export function buildGraphSetupCommands(expression: string): string[] {
  const trimmed = expression.trim();
  if (!trimmed) return [];
  return [`f(x)=${trimmed}`];
}
