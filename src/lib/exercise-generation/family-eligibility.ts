import type { ExerciseFamilyDefinition } from "./types";

/**
 * The single, shared definition of "this family may actually generate an
 * exercise for this lesson" — belt-and-suspenders per `types.ts`'s own
 * comment on `supportedLessonCodes`: a family declares who it's *willing*
 * to serve, a lesson context declares who it's *willing* to accept, and
 * both must agree. Before this function existed, `coverage-report.ts` had
 * its own copy of this check that silently dropped the `supportedLessonCodes`
 * half — so a lesson context naming an approved family in
 * `compatibleFamilyIds` was reported as having a working `approvedFamilyId`
 * even when that family's own `supportedLessonCodes` never listed the
 * lesson, which the real runtime resolvers (`instance-store.ts`'s
 * `pickApprovedFamily`/`pickPreviewableFamily`, `preview.ts`'s
 * `resolvePreviewInstance`, `generate-and-persist.ts`'s
 * `generateTriangleInstance`) would then reject outright. Independently
 * audited and confirmed 2026-12-12: 36 of 273 reported approved-family
 * mappings failed this check, one of them (HF-MAT-C-24-06) with a real
 * dynamic widget actually wired, meaning real students hitting that
 * lesson's practice step would have been rejected at generation time.
 *
 * Every call site that decides whether a family may serve a lesson —
 * runtime resolution AND coverage reporting alike — must go through this
 * one function, never re-derive the condition itself.
 */
export function isFamilyEligibleForLesson(
  family: Pick<ExerciseFamilyDefinition<unknown, unknown>, "supportedLessonCodes">,
  catalogueCode: string,
): boolean {
  return family.supportedLessonCodes.includes(catalogueCode);
}
