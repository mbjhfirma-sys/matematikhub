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
export type CuratedSequenceSlot = { readonly familyId: string; readonly variant?: string };
export type CuratedSequence = readonly CuratedSequenceSlot[];

export const CURATED_SEQUENCES: Readonly<Record<string, CuratedSequence>> = {
  "HF-MAT-C-02-01": [
    // "identify numerator" / "identify denominator" (§10's example objectives
    // 1-2) — one family, randomly asking for either part each draw.
    { familyId: "fraction-meaning.identify-part.v1", variant: "numerator" },
    { familyId: "fraction-meaning.identify-part.v1", variant: "denominator" },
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
  // Chapter 02 completion plan (2026-12-15) — each lesson below had
  // exactly one approved family (so every round repeated the same single
  // question shape 8 times) before this pass; each now alternates that
  // family with one new, equally-real sibling covering a genuinely
  // different (but still lesson-aligned) aspect of the same skill. 8
  // slots, not fewer — preserves each lesson's existing round length
  // exactly, deliberately not the "2-4 slots" shape the §11 lessons below
  // use for technical verification (that shape is bug #5 when mistaken
  // for a finished lesson; these are real, finished lessons).
  "HF-MAT-C-02-02": [
    { familyId: "fraction-simplify.reduce.v1" },
    { familyId: "fraction-simplify.extend.v1" },
    { familyId: "fraction-simplify.reduce.v1" },
    { familyId: "fraction-simplify.extend.v1" },
    { familyId: "fraction-simplify.reduce.v1" },
    { familyId: "fraction-simplify.extend.v1" },
    { familyId: "fraction-simplify.reduce.v1" },
    { familyId: "fraction-simplify.extend.v1" },
  ],
  "HF-MAT-C-02-03": [
    { familyId: "fraction-arithmetic.addition.v1" },
    { familyId: "fraction-arithmetic.addition-chocolate.v1" },
    { familyId: "fraction-arithmetic.addition.v1" },
    { familyId: "fraction-arithmetic.addition-chocolate.v1" },
    { familyId: "fraction-arithmetic.addition.v1" },
    { familyId: "fraction-arithmetic.addition-chocolate.v1" },
    { familyId: "fraction-arithmetic.addition.v1" },
    { familyId: "fraction-arithmetic.addition-chocolate.v1" },
  ],
  "HF-MAT-C-02-04": [
    { familyId: "fraction-arithmetic.subtraction.v1" },
    { familyId: "fraction-arithmetic.subtraction-cake.v1" },
    { familyId: "fraction-arithmetic.subtraction.v1" },
    { familyId: "fraction-arithmetic.subtraction-cake.v1" },
    { familyId: "fraction-arithmetic.subtraction.v1" },
    { familyId: "fraction-arithmetic.subtraction-cake.v1" },
    { familyId: "fraction-arithmetic.subtraction.v1" },
    { familyId: "fraction-arithmetic.subtraction-cake.v1" },
  ],
  "HF-MAT-C-02-05": [
    { familyId: "fraction-arithmetic.multiplication.v1" },
    { familyId: "fraction-arithmetic.multiplication-groups.v1" },
    { familyId: "fraction-arithmetic.multiplication.v1" },
    { familyId: "fraction-arithmetic.multiplication-groups.v1" },
    { familyId: "fraction-arithmetic.multiplication.v1" },
    { familyId: "fraction-arithmetic.multiplication-groups.v1" },
    { familyId: "fraction-arithmetic.multiplication.v1" },
    { familyId: "fraction-arithmetic.multiplication-groups.v1" },
  ],
  "HF-MAT-C-02-06": [
    { familyId: "fraction-arithmetic.division.v1" },
    { familyId: "fraction-arithmetic.division-measuring.v1" },
    { familyId: "fraction-arithmetic.division.v1" },
    { familyId: "fraction-arithmetic.division-measuring.v1" },
    { familyId: "fraction-arithmetic.division.v1" },
    { familyId: "fraction-arithmetic.division-measuring.v1" },
    { familyId: "fraction-arithmetic.division.v1" },
    { familyId: "fraction-arithmetic.division-measuring.v1" },
  ],
  "HF-MAT-C-02-07": [
    { familyId: "fraction-algebra.simplify.v1" },
    { familyId: "fraction-algebra.simplify-with-cancellation.v1" },
    { familyId: "fraction-algebra.simplify.v1" },
    { familyId: "fraction-algebra.simplify-with-cancellation.v1" },
    { familyId: "fraction-algebra.simplify.v1" },
    { familyId: "fraction-algebra.simplify-with-cancellation.v1" },
    { familyId: "fraction-algebra.simplify.v1" },
    { familyId: "fraction-algebra.simplify-with-cancellation.v1" },
  ],
  // UNIFIED LEARNING EXPERIENCE directive §11 — "verify the mechanism
  // generalizes to contrasting topics" before §12's curriculum-wide
  // rollout. Each of the 4 lessons below already has its family already
  // APPROVED in production — zero new families, zero changes to the
  // curated-sequence engine itself, only new config entries +
  // DYNAMIC_WIDGET_KIND_BY_FAMILY lookups. Each sequence repeats its
  // lesson's one genuinely-eligible family across 3 slots (§9: reusing
  // one family across slots is deliberate, not padding) — the directive's
  // own explicit "2-4 slots is acceptable for technical verification, but
  // is NOT a completed student lesson": these are verification slices,
  // not claimed as finished §10-style pilots.
  //
  // Investigated a genuinely heterogeneous (2-family) pick for each
  // lesson first: several lesson contexts in this curriculum (19-18,
  // 20-10, 19-06, 20-09, 20-16) list a SECOND family in their own
  // `compatibleFamilyIds` that the family's own `supportedLessonCodes`
  // does not actually include — a pre-existing inconsistency (confirmed
  // via `isFamilyEligibleForLesson`), not something this batch
  // introduced, and out of this directive's scope to correct. Picked the
  // one family that IS genuinely eligible in each case instead of
  // building on the broken assumption.
  "HF-MAT-C-05-06": [
    // Equations/algebra — this lesson's only compatible family, reused
    // across slots per §9 (rng varies the equation's own coefficients).
    { familyId: "linear-equation.two-step.v1" },
    { familyId: "linear-equation.two-step.v1" },
    { familyId: "linear-equation.two-step.v1" },
  ],
  "HF-MAT-C-17-07": [
    // Geometry/trigonometry — same single-family-reused pattern.
    { familyId: "triangle-task.sin.right-triangle.v1" },
    { familyId: "triangle-task.sin.right-triangle.v1" },
    { familyId: "triangle-task.sin.right-triangle.v1" },
  ],
  "HF-MAT-C-19-18": [
    // Statistics — the interactive construction widget (keyboard-nudge
    // the 5 boxplot landmarks), already this lesson's own approved
    // family; repeated per §9.
    { familyId: "statistics-boxplot.construct.v1" },
    { familyId: "statistics-boxplot.construct.v1" },
    { familyId: "statistics-boxplot.construct.v1" },
  ],
  "HF-MAT-C-11-06": [
    // Exponential functions — same single-family-reused pattern.
    { familyId: "exponential-function.evaluate.v1" },
    { familyId: "exponential-function.evaluate.v1" },
    { familyId: "exponential-function.evaluate.v1" },
  ],
};

export function getCuratedSequence(catalogueCode: string): CuratedSequence | null {
  return CURATED_SEQUENCES[catalogueCode] ?? null;
}

// Independent code review finding: these 4 lessons (§11's own "contrasting-
// topic" entries above) repeat one already-approved family 3x purely to
// verify the mechanism generalizes — that section's own comment already
// says so explicitly ("these are verification slices, not claimed as
// finished §10-style pilots"). A fully-approved curated sequence alone is
// not sufficient grounds to replace a lesson's legacy content; it must
// also be one of the explicitly migrated, pedagogically-complete lesson
// sequences, not a technical-verification slice like these.
const TECHNICAL_VERIFICATION_ONLY_SEQUENCES = new Set<string>(["HF-MAT-C-05-06", "HF-MAT-C-17-07", "HF-MAT-C-19-18", "HF-MAT-C-11-06"]);

/** Whether this catalogueCode's curated sequence (if it has one) is a
 * finished, pedagogically-complete lesson sequence allowed to replace this
 * lesson's legacy content — as opposed to having no curated sequence at
 * all, or being one of the technical-verification-only slices above. Pure
 * config classification only; the OTHER half of the "may replace legacy
 * content" bar — every distinct family the sequence names being actually
 * approved — is checked separately and asynchronously, by
 * instance-store.ts's isCuratedSequenceFullyApproved. */
export function curatedSequenceReplacesLegacyContent(catalogueCode: string): boolean {
  return !!CURATED_SEQUENCES[catalogueCode] && !TECHNICAL_VERIFICATION_ONLY_SEQUENCES.has(catalogueCode);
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

/** Mirrors `curatedFamilyIdForIndex` exactly, for the slot's own variant
 * hint (e.g. which sub-skill identify-part should ask about), if it has
 * one. */
export function curatedVariantForIndex(catalogueCode: string, completedCount: number): string | undefined {
  const sequence = CURATED_SEQUENCES[catalogueCode];
  if (!sequence || sequence.length === 0) return undefined;
  const index = Math.min(Math.max(completedCount, 0), sequence.length - 1);
  return sequence[index].variant;
}
