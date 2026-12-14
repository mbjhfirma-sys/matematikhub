/**
 * UNIFIED LEARNING EXPERIENCE directive §3/§6/§9/§10 — "Udforsk og løs
 * opgaver": a FIXED, curated, heterogeneous sequence of tasks for a
 * lesson, distinct from the regenerating single-family practice round
 * every other lesson already has. Plain, additive, git-tracked config
 * (mirrors `learning-modules.ts`'s own pattern) — no migration, no new
 * table. A lesson absent from this map keeps today's exact behavior
 * (one fixed family, regenerated target-count times) unchanged.
 *
 * Reusing the SAME familyId across more than one slot is deliberate
 * where the directive calls for it (§9: "do not interpret two generated
 * exercises as requiring two new TypeScript families") — each slot is a
 * genuinely meaningful step in the sequence, not padding.
 */
export type CuratedSequenceSlot = { readonly familyId: string };
export type CuratedSequence = readonly CuratedSequenceSlot[];

export const CURATED_SEQUENCES: Readonly<Record<string, CuratedSequence>> = {
  "HF-MAT-C-02-01": [
    // "identify numerator" / "identify denominator" (§10's example objectives
    // 1-2) — one family, randomly asking for either part each draw.
    { familyId: "fraction-meaning.identify-part.v1" },
    { familyId: "fraction-meaning.identify-part.v1" },
    // "interpret a fraction bar" / "write the fraction from a figure"
    // (objectives 3-4) — the existing family, reused directly per §9.
    { familyId: "fraction-meaning.visualize.v1" },
    { familyId: "fraction-meaning.visualize.v1" },
    // "construct/shade a fraction model" (objective 5) — the one
    // objective needing a genuinely new interactive widget (§10).
    { familyId: "fraction-meaning.build-model.v1" },
    // "determine the complementary fraction" (objective 6).
    { familyId: "fraction-meaning.complement.v1" },
    // "determine whole quantities from fractional parts" (objective 7).
    { familyId: "fraction-meaning.whole-from-part.v1" },
    // "the applied-problem framing" (objective 8) — same relationship,
    // opposite direction (part from whole), wrapped in a concrete scenario.
    { familyId: "fraction-meaning.applied-problem.v1" },
  ],
};

export function getCuratedSequence(catalogueCode: string): CuratedSequence | null {
  return CURATED_SEQUENCES[catalogueCode] ?? null;
}

export function curatedTargetCount(catalogueCode: string): number | null {
  return CURATED_SEQUENCES[catalogueCode]?.length ?? null;
}

/** Clamped to the last slot past the sequence's end — defensive only; a
 * round normally finishes (and stops requesting new instances) once
 * `completedCount` reaches the sequence's own length. */
export function curatedFamilyIdForIndex(catalogueCode: string, completedCount: number): string | null {
  const sequence = CURATED_SEQUENCES[catalogueCode];
  if (!sequence || sequence.length === 0) return null;
  const index = Math.min(Math.max(completedCount, 0), sequence.length - 1);
  return sequence[index].familyId;
}
