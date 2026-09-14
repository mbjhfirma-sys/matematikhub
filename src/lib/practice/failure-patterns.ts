import { eq, and, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { exerciseAttemptSteps, practiceSessionQuestions, practiceSessions } from "@/lib/db/schema";

const RECENT_WINDOW = 5;

/**
 * The validator already classifies *why* a step was wrong — this looks at
 * a user's recent classifications for a skill and suggests which hint tier
 * is most likely to address the pattern: invalid_transformation (a
 * structural misunderstanding) points at the concept hint; arithmetic_slip
 * (a mechanical error in an otherwise-valid approach) points at the
 * concrete next_step nudge. Only a suggestion — HintPanel still requires
 * the student to ask for it, never auto-reveals.
 */
export async function getSuggestedHintTier(
  userId: string,
  skillId: string,
): Promise<"concept" | "next_step" | null> {
  const rows = await db
    .select({ validationResult: exerciseAttemptSteps.validationResult })
    .from(exerciseAttemptSteps)
    .innerJoin(
      practiceSessionQuestions,
      eq(practiceSessionQuestions.id, exerciseAttemptSteps.practiceSessionQuestionId),
    )
    .innerJoin(practiceSessions, eq(practiceSessions.id, practiceSessionQuestions.practiceSessionId))
    .where(and(eq(practiceSessions.userId, userId), eq(practiceSessions.skillId, skillId)))
    .orderBy(desc(exerciseAttemptSteps.createdAt))
    .limit(RECENT_WINDOW);

  const slips = rows.filter((r) => r.validationResult === "arithmetic_slip").length;
  const invalids = rows.filter((r) => r.validationResult === "invalid_transformation").length;

  if (slips === 0 && invalids === 0) return null;
  return invalids > slips ? "concept" : "next_step";
}
