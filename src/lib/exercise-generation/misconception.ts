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
  "linear-equation.graphical-solve.v1",
  "number-line.integer-arithmetic.v1",
]);

export function illustrationKeyForFamily(familyId: string): string | null {
  return ILLUSTRATED_FAMILIES.has(familyId) ? familyId : null;
}

/**
 * Directive F item 2 — genuine cross-family adaptive learning: when a
 * student's wrong answer matches a CONFIRMED (confidence "specific")
 * misconception, and that misconception maps to a real prerequisite
 * skill that an ALREADY-REGISTERED family teaches, offer a detour into
 * practicing that prerequisite before returning to the original question.
 *
 * Deliberately a small, explicit, hand-picked map — not a mechanical
 * "every family gets some redirect" — and every target here is a family
 * that already exists and already has its own matching misconception
 * hook for the SAME underlying confusion (verified below, not assumed):
 * - percentage-calculate.of-quantity.v1 ("forgot to divide by 100") ->
 *   percentage-basics.convert.v1, which teaches exactly that conversion.
 * - percentage-change.apply-factor.v1 ("used r instead of F") ->
 *   percentage-rate.growth-factor.v1, which teaches F = 1 + r directly.
 * - interest-formula.{capital-growth,find-starting-capital,find-rate}.v1
 *   ("simpel rente instead of rentes rente") -> interest-compound.year-
 *   by-year.v1 (HF-MAT-C-08-02), the lesson that exists specifically to
 *   teach that distinction, one step before the closed-form formula.
 *
 * Only ever consulted with confidence "specific" — never "uncertain" —
 * matching the directive's own explicit caution: "do not redirect
 * students based solely on the number of incorrect answers" and
 * "distinguish confirmed mathematical mistakes from uncertain diagnoses."
 */
export type PrerequisiteRule = {
  prerequisiteFamilyId: string;
  prerequisiteGeneratorVersion: string;
  prerequisiteCatalogueCode: string;
  reasonDa: string;
};

const PREREQUISITE_RULES: Record<string, PrerequisiteRule> = {
  "percentage-calculate.of-quantity.v1": {
    prerequisiteFamilyId: "percentage-basics.convert.v1",
    prerequisiteGeneratorVersion: "percentage-basics-convert-v1",
    prerequisiteCatalogueCode: "HF-MAT-C-07-01",
    reasonDa: "Det ser ud til, at omregning mellem procent og decimaltal er det, der er svært lige nu.",
  },
  "percentage-change.apply-factor.v1": {
    prerequisiteFamilyId: "percentage-rate.growth-factor.v1",
    prerequisiteGeneratorVersion: "percentage-rate-growth-factor-v1",
    prerequisiteCatalogueCode: "HF-MAT-C-07-06",
    reasonDa: "Det ser ud til, at fremskrivningsfaktoren F = 1 + r er det, der er svært lige nu.",
  },
  "interest-formula.capital-growth.v1": {
    prerequisiteFamilyId: "interest-compound.year-by-year.v1",
    prerequisiteGeneratorVersion: "interest-compound-year-by-year-v1",
    prerequisiteCatalogueCode: "HF-MAT-C-08-02",
    reasonDa: "Det ser ud til, at forskellen mellem simpel rente og rentes rente er det, der er svært lige nu.",
  },
  "interest-formula.find-starting-capital.v1": {
    prerequisiteFamilyId: "interest-compound.year-by-year.v1",
    prerequisiteGeneratorVersion: "interest-compound-year-by-year-v1",
    prerequisiteCatalogueCode: "HF-MAT-C-08-02",
    reasonDa: "Det ser ud til, at forskellen mellem simpel rente og rentes rente er det, der er svært lige nu.",
  },
  "interest-formula.find-rate.v1": {
    prerequisiteFamilyId: "interest-compound.year-by-year.v1",
    prerequisiteGeneratorVersion: "interest-compound-year-by-year-v1",
    prerequisiteCatalogueCode: "HF-MAT-C-08-02",
    reasonDa: "Det ser ud til, at forskellen mellem simpel rente og rentes rente er det, der er svært lige nu.",
  },
};

export function prerequisiteRuleFor(familyId: string, confidence: "specific" | "uncertain"): PrerequisiteRule | null {
  if (confidence !== "specific") return null;
  return PREREQUISITE_RULES[familyId] ?? null;
}
