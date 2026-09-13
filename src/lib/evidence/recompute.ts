import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { skillEvidence } from "@/lib/db/schema";

// A tunable starting rule, not a validated mastery threshold (brief §4):
// 3 fresh independent-correct answers across at least 2 distinct question
// versions before a skill counts as demonstrated independently.
const INDEPENDENT_CORRECT_THRESHOLD = 3;
const MIN_DISTINCT_FORMS = 2;

export async function recordPractiseResult(
  userId: string,
  skillId: string,
  hintUsed: boolean,
) {
  const [existing] = await db
    .select()
    .from(skillEvidence)
    .where(and(eq(skillEvidence.userId, userId), eq(skillEvidence.skillId, skillId)))
    .limit(1);

  // Practise-mode evidence never downgrades a skill that already has
  // independent or retained evidence.
  const nextState =
    existing?.state === "demonstrated_independent" || existing?.state === "retained"
      ? existing.state
      : "demonstrated_supported";
  const hintUsedFlag = hintUsed || (existing?.hintUsedFlag ?? false);

  await db
    .insert(skillEvidence)
    .values({ userId, skillId, state: nextState, hintUsedFlag })
    .onConflictDoUpdate({
      target: [skillEvidence.userId, skillEvidence.skillId],
      set: { state: nextState, hintUsedFlag, updatedAt: new Date() },
    });
}

export async function recordDemonstrateResult(
  userId: string,
  skillId: string,
  questionVersionId: string,
  isCorrect: boolean,
) {
  const [existing] = await db
    .select()
    .from(skillEvidence)
    .where(and(eq(skillEvidence.userId, userId), eq(skillEvidence.skillId, skillId)))
    .limit(1);

  if (!isCorrect) {
    if (!existing || existing.state === "not_assessed") {
      await db
        .insert(skillEvidence)
        .values({ userId, skillId, state: "needs_practice" })
        .onConflictDoUpdate({
          target: [skillEvidence.userId, skillEvidence.skillId],
          set: { state: "needs_practice", updatedAt: new Date() },
        });
    }
    return;
  }

  const priorForms = existing?.independentFormsSeen ?? [];
  const forms = priorForms.includes(questionVersionId)
    ? priorForms
    : [...priorForms, questionVersionId];
  const correctCount = (existing?.independentCorrectCount ?? 0) + 1;

  const qualifies =
    correctCount >= INDEPENDENT_CORRECT_THRESHOLD && forms.length >= MIN_DISTINCT_FORMS;
  const state = qualifies ? "demonstrated_independent" : (existing?.state ?? "needs_practice");

  await db
    .insert(skillEvidence)
    .values({
      userId,
      skillId,
      state,
      independentCorrectCount: correctCount,
      independentFormsSeen: forms,
      lastIndependentAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [skillEvidence.userId, skillEvidence.skillId],
      set: {
        state,
        independentCorrectCount: correctCount,
        independentFormsSeen: forms,
        lastIndependentAt: new Date(),
        updatedAt: new Date(),
      },
    });
}
