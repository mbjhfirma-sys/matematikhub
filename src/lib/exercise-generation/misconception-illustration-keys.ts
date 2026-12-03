/**
 * The plain, server-readable list of family IDs that have a registered
 * misconception illustration in `REMEDIATION_ILLUSTRATIONS`
 * (`src/components/lessons/remediation-illustrations.tsx`). That file has
 * its own `"use client"` directive, which means ANY export from it —
 * including a plain object/array, not just its React components — turns
 * into an opaque client reference when imported from server code; a
 * Server Component that does `Object.keys(REMEDIATION_ILLUSTRATIONS)`
 * silently gets zero keys instead of the real 8 (confirmed via a real
 * browser run of the Visualization Studio page before this file existed).
 * This list is the fix: a genuinely separate, non-"use client" module a
 * Server Component can read normally. `remediation-illustration-keys.test.ts`
 * guards the two lists from drifting apart.
 */
export const MISCONCEPTION_ILLUSTRATION_FAMILY_IDS = [
  "fraction-arithmetic.addition.v1",
  "fraction-arithmetic.subtraction.v1",
  "linear-equation.two-step.v1",
  "percentage-calculate.of-quantity.v1",
  "interest-formula.capital-growth.v1",
  "interest-formula.find-starting-capital.v1",
  "interest-formula.find-rate.v1",
  "linear-equation.graphical-solve.v1",
  "number-line.integer-arithmetic.v1",
] as const;
