export function formatNumber(n: number, maxDecimals = 4): string {
  if (!Number.isFinite(n)) return "—";
  return n.toLocaleString("da-DK", { maximumFractionDigits: maxDecimals });
}
