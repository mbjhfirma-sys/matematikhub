import type { AfsnitStep } from "./chapters";

/**
 * UNIFIED LEARNING EXPERIENCE directive §7: the one predicate that
 * decides whether a step counts toward completionPercent at all. A
 * teaching_explore ("Udforsk") step stays optional, exactly as before;
 * a generated_practice step is required UNLESS it's a reviewer-only
 * preview of an unapproved family (never persisted, never real student
 * evidence); every real authored content block stays required, exactly
 * as completionPercent always treated it. Pure and DB-free so the rule
 * itself is directly unit-testable (tests/chapters.test.ts) — kept in its
 * own module, separate from chapters.ts's other (DB-backed) exports, so a
 * client component (ChapterPlayer.tsx) can import this one rule without
 * pulling `db` into the browser bundle.
 */
export function isRequiredStep(step: Pick<AfsnitStep, "blockType" | "content">): boolean {
  if (step.blockType === "teaching_explore") return false;
  if (step.blockType === "generated_practice") {
    return !(step.content as { preview?: unknown }).preview;
  }
  return true;
}
