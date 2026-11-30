// Client-safe display formatting shared by TangentGraph/StepReveal/
// OpgaveloeserRunner. Deliberately separate from generate.ts's own Danish
// formatting (formatQuadraticDa et al.) — that module pulls in the db
// client and must stay server-only, so this is a small, intentional
// duplication across that boundary rather than a shared import.
export function formatNum(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

export function formatSignedTerm(value: number, unit: string): string {
  const rounded = Math.round(value * 100) / 100;
  return rounded >= 0 ? `+ ${formatNum(rounded)}${unit}` : `− ${formatNum(Math.abs(rounded))}${unit}`;
}

export function formatQuadraticDisplay(a: number, b: number, c: number): string {
  const leadTerm = a === 1 ? "x²" : a === -1 ? "−x²" : `${a}x²`;
  const bTerm = b === 0 ? "" : ` ${formatSignedTerm(b, "x")}`;
  const cTerm = c === 0 ? "" : ` ${formatSignedTerm(c, "")}`;
  return `${leadTerm}${bTerm}${cTerm}`;
}

export function formatLinearAnswer(slope: number, intercept: number): string {
  return intercept === 0 ? `${formatNum(slope)}x` : `${formatNum(slope)}x ${formatSignedTerm(intercept, "")}`;
}
