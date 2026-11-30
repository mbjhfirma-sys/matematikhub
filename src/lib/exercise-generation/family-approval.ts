import { and, desc, eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { exerciseFamilyApprovals } from "@/lib/db/schema/exercise-generation";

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
 * can mean the generation rules or pedagogical content changed.
 */
export type FamilyApprovalStatus = "unreviewed" | "approved" | "needs_changes";

export async function getFamilyApprovalStatus(familyId: string, generatorVersion: string): Promise<FamilyApprovalStatus> {
  const [latest] = await db
    .select({ decision: exerciseFamilyApprovals.decision })
    .from(exerciseFamilyApprovals)
    .where(and(eq(exerciseFamilyApprovals.familyId, familyId), eq(exerciseFamilyApprovals.generatorVersion, generatorVersion)))
    .orderBy(desc(exerciseFamilyApprovals.decidedAt))
    .limit(1);

  if (!latest) return "unreviewed";
  if (latest.decision === "approved") return "approved";
  return "needs_changes";
}

export async function approveFamily(familyId: string, generatorVersion: string, reviewer: string, notes?: string) {
  await db.insert(exerciseFamilyApprovals).values({
    familyId,
    generatorVersion,
    decision: "approved",
    reviewer,
    notes: notes ?? null,
  });
}

export async function requestFamilyChanges(familyId: string, generatorVersion: string, reviewer: string, notes: string) {
  await db.insert(exerciseFamilyApprovals).values({
    familyId,
    generatorVersion,
    decision: "needs_changes",
    reviewer,
    notes,
  });
}
