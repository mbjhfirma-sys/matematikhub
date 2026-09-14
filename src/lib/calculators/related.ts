import { CALCULATORS, type CalculatorSlug } from "./registry";

// Deliberately just a static mapping, not a schema column — this is small,
// low-stakes editorial association data, not something that needs its own
// migration (CLAUDE.md: don't add a schema field for what code can hold).
// Purely a discovery link — calculator use is never evidence (Phase 1: the
// workspace validates the student's own steps; a calculator solves *for*
// them, a different, explicitly separate concern that stays separate here).
const RELATED_CALCULATORS: Record<string, CalculatorSlug[]> = {
  A02: ["equation-solver"],
  A06: ["equation-solver"],
};

export function getRelatedCalculators(catalogueCode: string) {
  const slugs = RELATED_CALCULATORS[catalogueCode] ?? [];
  return slugs
    .map((slug) => CALCULATORS.find((c) => c.slug === slug))
    .filter((c): c is (typeof CALCULATORS)[number] => c !== undefined);
}
