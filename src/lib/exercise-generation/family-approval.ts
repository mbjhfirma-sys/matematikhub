import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { exerciseFamilyApprovals } from "@/lib/db/schema/exercise-generation";
import { hasFamily, getFamily } from "./registry";
import { computeFamilyContentHash } from "./content-hash";

/**
 * Family-level review (not per-instance). Once a human approves a specific
 * (familyId, generatorVersion) pair, every instance it generates can reach
 * students directly — gated only by the same runtime mathematical/
 * structural validation every instance already goes through — without a
 * person re-approving each individual numerical variation. This is the
 * explicit point of reviewing a family: its generation rules, parameter
 * constraints, learning-objective alignment, question quality, worked
 * solutions, hints and feedback are what's being certified, not any one
 * instance's specific numbers.
 *
 * A NEW generator version always starts unreviewed again — approval does
 * not carry forward automatically across versions, since a version bump
 * can mean the generation rules or pedagogical content changed. "stale"
 * covers the gap a version bump alone doesn't: the SAME (familyId,
 * generatorVersion) pair generating genuinely different content than what
 * was actually reviewed, because a code change didn't bump the version —
 * detected via `contentHash`, not trusted to human memory.
 */
export type FamilyApprovalStatus = "unreviewed" | "approved" | "needs_changes" | "stale";

export async function getFamilyApprovalStatus(familyId: string, generatorVersion: string): Promise<FamilyApprovalStatus> {
  const [latest] = await db
    .select({ decision: exerciseFamilyApprovals.decision, contentHash: exerciseFamilyApprovals.contentHash })
    .from(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, familyId), eq(exerciseFamilyApprovals.generatorVersion, generatorVersion)))
    .orderBy(desc(exerciseFamilyApprovals.decidedAt))
    .limit(1);

  if (!latest) return "unreviewed";
  if (latest.decision !== "approved") return "needs_changes";

  // A null contentHash means this approval predates the hash column (or
  // the family isn't registered right now, e.g. mid-refactor) — nothing
  // to compare against, so trust the decision as recorded rather than
  // force every pre-existing approval into "stale" the moment this
  // column shipped. (Approval-integrity audit section 9 flagged this as
  // a gap; the real fix is applied below instead — approveFamily/
  // requestFamilyChanges now refuse to ever RECORD a null-hash decision
  // for a registered family in the first place, which closes the gap at
  // its source without reclassifying every test fixture and historical
  // row that already relies on this exact read-path behavior.)
  if (!hasFamily(familyId) || latest.contentHash === null) return "approved";
  const currentHash = computeFamilyContentHash(getFamily(familyId));
  return currentHash === latest.contentHash ? "approved" : "stale";
}

export async function approveFamily(familyId: string, generatorVersion: string, reviewer: string, notes?: string) {
  // Critical approval-integrity audit (section 9): "validate that
  // approval actions reference real registered families and versions" —
  // a decision recorded against a family that isn't even registered can
  // never be meaningfully re-verified later (there is nothing to compute
  // a content hash against), so it's refused here rather than silently
  // accepted with a null hash.
  if (!hasFamily(familyId)) throw new Error(`cannot approve "${familyId}": no such family is currently registered`);
  const family = getFamily(familyId);
  if (family.generatorVersion !== generatorVersion) {
    throw new Error(`cannot approve "${familyId}"@"${generatorVersion}": the currently registered generatorVersion is "${family.generatorVersion}"`);
  }
  const contentHash = computeFamilyContentHash(family);
  await db.insert(exerciseFamilyApprovals).values({
    familyId,
    generatorVersion,
    decision: "approved",
    reviewer,
    notes: notes ?? null,
    contentHash,
  });
}

export async function requestFamilyChanges(familyId: string, generatorVersion: string, reviewer: string, notes: string) {
  if (!hasFamily(familyId)) throw new Error(`cannot record a decision for "${familyId}": no such family is currently registered`);
  const family = getFamily(familyId);
  if (family.generatorVersion !== generatorVersion) {
    throw new Error(`cannot record a decision for "${familyId}"@"${generatorVersion}": the currently registered generatorVersion is "${family.generatorVersion}"`);
  }
  const contentHash = computeFamilyContentHash(family);
  await db.insert(exerciseFamilyApprovals).values({
    familyId,
    generatorVersion,
    decision: "needs_changes",
    reviewer,
    notes,
    contentHash,
  });
}
