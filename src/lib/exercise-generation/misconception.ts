/**
 * The deterministic half of the intelligent feedback loop (master prompt's
 * "analyze the submitted answer... identify the likely underlying
 * misunderstanding... select an appropriate corrective strategy") — pure,
 * free, and instant, unlike the AI explanation step (`ai-remediation.ts`),
 * which is a paid call a student opts into separately. Kept as its own
 * file (not inlined into `actions.ts`) so it has an independent unit-test
 * suite that doesn't need a database.
 */

export type MisconceptionAssessment = {
  label: string;
  /**
   * "specific" — a family's own `buildMisconceptionFeedbackDa` (or, for
   * equation steps, the validator's own arithmetic_slip/invalid_
   * transformation classification) recognized a concrete mistake pattern.
   * "uncertain" — no family-specific signal fired; `label` is the generic
   * grader reason, not a diagnosed misconception. Never upgrade this to
   * "specific" from a single wrong answer alone (master prompt: "do not
   * confidently diagnose a misconception when the student's answer
   * provides insufficient evidence").
   */
  confidence: "specific" | "uncertain";
};

const FALLBACK_LABEL = "Svaret er forkert, men den konkrete årsag er usikker ud fra forsøgene indtil nu — prøv at gennemgå metoden igen.";

export function classifyMisconception(specific: string | undefined, genericReason: string | undefined): MisconceptionAssessment {
  if (specific) return { label: specific, confidence: "specific" };
  return { label: genericReason ?? FALLBACK_LABEL, confidence: "uncertain" };
}

/**
 * Which families have a real, parameter-driven remediation illustration
 * built (`remediation-illustrations.tsx`'s own dispatch map uses the same
 * keys) — deliberately a small, explicit allowlist rather than "every
 * family gets a generic placeholder," since master prompt §2 explicitly
 * rules out illustrations that aren't derived from the exact exercise.
 * Extend this (and the dispatch map) together when a new family earns one.
 */
const ILLUSTRATED_FAMILIES = new Set<string>([
  "fraction-arithmetic.addition.v1",
  "fraction-arithmetic.subtraction.v1",
  "linear-equation.two-step.v1",
  "percentage-calculate.of-quantity.v1",
  "interest-formula.capital-growth.v1",
  "interest-formula.find-starting-capital.v1",
  "interest-formula.find-rate.v1",
]);

export function illustrationKeyForFamily(familyId: string): string | null {
  return ILLUSTRATED_FAMILIES.has(familyId) ? familyId : null;
}
