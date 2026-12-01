import type { skillEvidence } from "@/lib/db/schema/evidence";
import type { DifficultyLevel } from "@/lib/exercise-generation/types";

/** Only the one field this function actually reads — narrower than the
 * full row so a caller (or a test) can pass a plain `{ state }` literal
 * instead of constructing every column. */
type SkillEvidenceStateOnly = Pick<typeof skillEvidence.$inferSelect, "state">;

/**
 * Directive J item 4 — derives a difficulty tier purely from the student's
 * PERSISTED skill-evidence state, never from the attempt currently in
 * progress. This is what makes "do not lower difficulty or diagnose a
 * weakness based on a single mistake" true by construction rather than by
 * convention: `skillEvidence.state` itself already can't move on one wrong
 * answer (`recordPractiseResult` never downgrades independent/retained
 * evidence; an ordinary wrong demonstrate-mode answer below the retention
 * threshold is a documented no-op in recompute.ts) — so anything derived
 * only from `state`, as this function does, inherits that same stability.
 *
 * - No evidence yet, or still working toward independence: "foundational"
 *   — the gentlest in-scope shape, appropriate while a skill is unproven.
 * - Succeeded with support (a hint or remediation was involved): "standard"
 *   — ready for the family's own unassisted baseline difficulty.
 * - Demonstrated independently, or already retained: "challenge" — proven
 *   unassisted understanding earns a structurally harder instance, not
 *   just a bigger number (item 4's own "increase difficulty when
 *   sufficient independent evidence supports it").
 */
export function deriveDifficultyLevel(evidence: SkillEvidenceStateOnly | undefined): DifficultyLevel {
  if (!evidence) return "foundational";
  switch (evidence.state) {
    case "demonstrated_independent":
    case "retained":
      return "challenge";
    case "demonstrated_supported":
      return "standard";
    case "needs_practice":
    case "not_assessed":
    default:
      return "foundational";
  }
}
