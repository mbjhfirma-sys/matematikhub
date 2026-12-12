/**
 * Annuity formulas — chapter 24 ("Supplerende stof")'s own new
 * computational need for HF-MAT-C-24-02/03/04 (loan amortization,
 * annuity savings, annuity loans). Nothing in the codebase already did
 * this (chapter 8's `interest-formula.ts` only covers simple compound
 * growth with no recurring payment). All three functions are verified
 * against the curriculum's own manuscript-stated results (not a
 * textbook formula taken on faith): `remainingBalanceAfterPayments
 * (10000, 0.01, 1100, 2)` gives exactly 7990 (HF-MAT-C-24-02's own
 * two-month loan example); `annuityFutureValue(1000, 0.05, 3)` gives
 * exactly 3152.50 (HF-MAT-C-24-03's own three-year opsparing example);
 * `annuityPayment(10000, 0.05, 3)` gives ≈3672.09, and feeding that back
 * into `remainingBalanceAfterPayments` for 1/2/3 periods gives
 * ≈6827.91 / ≈3497.22 / ≈0 (HF-MAT-C-24-04's own amortisationstabel).
 */

/** Restgæld after `periods` fixed payments of `payment` on a loan of
 * `principal` at per-period rate `rate` (e.g. 0.05 for 5%) — the closed
 * form of repeatedly applying "restgæld efter en måned er restgælden
 * ganget med (1+rate) minus ydelsen", the exact roll-forward rule
 * HF-MAT-C-24-02's own manuscript states directly. */
export function remainingBalanceAfterPayments(principal: number, rate: number, payment: number, periods: number): number {
  if (rate === 0) return principal - payment * periods;
  const growth = Math.pow(1 + rate, periods);
  return principal * growth - payment * ((growth - 1) / rate);
}

/** Future value of `periods` equal deposits of `payment`, each made at
 * the END of its own period, at per-period rate `rate` — the standard
 * "annuitetsopsparing" formula HF-MAT-C-24-03's own manuscript derives
 * from first principles (summing each deposit's own fremskrevne value). */
export function annuityFutureValue(payment: number, rate: number, periods: number): number {
  if (rate === 0) return payment * periods;
  return payment * ((Math.pow(1 + rate, periods) - 1) / rate);
}

/** The fixed payment that fully amortizes `principal` over `periods`
 * equal payments at per-period rate `rate` — the standard
 * "annuitetslån" formula HF-MAT-C-24-04's own manuscript states
 * directly (ydelse = G·r / (1−(1+r)^−n)). */
export function annuityPayment(principal: number, rate: number, periods: number): number {
  if (rate === 0) return principal / periods;
  return (principal * rate) / (1 - Math.pow(1 + rate, -periods));
}
