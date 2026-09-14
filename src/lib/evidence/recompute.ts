import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { skillEvidence } from "@/lib/db/schema";

// A tunable starting rule, not a validated mastery threshold (brief §4):
// 3 fresh independent-correct answers across at least 2 distinct question
// versions before a skill counts as demonstrated independently.
const INDEPENDENT_CORRECT_THRESHOLD = 3;
const MIN_DISTINCT_FORMS = 2;
// Also tunable, not a validated spacing algorithm — a starting point for
// when a "demonstrated independent" skill should be rechecked.
const REVIEW_INTERVAL_DAYS = 7;

function daysFromNow(days: number): Date {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d;
}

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

function isRetainable(state: string | undefined): boolean {
  return state === "demonstrated_independent" || state === "retained";
}

function isCheckDue(retainedCheckAt: Date | null | undefined): boolean {
  return !!retainedCheckAt && retainedCheckAt.getTime() <= Date.now();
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
    // A failed spaced recheck is the one case a wrong Demonstrate answer
    // moves state backward — otherwise a single miss on an already-earned
    // skill wouldn't erase it (brief §4's rule is about earning independent
    // evidence, not any single wrong answer undoing it).
    if (isRetainable(existing?.state) && isCheckDue(existing?.retainedCheckAt)) {
      await db
        .update(skillEvidence)
        .set({
          state: "needs_practice",
          independentCorrectCount: 0,
          independentFormsSeen: [],
          retainedCheckAt: null,
          updatedAt: new Date(),
        })
        .where(and(eq(skillEvidence.userId, userId), eq(skillEvidence.skillId, skillId)));
      return;
    }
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

  // A correct answer arriving on/after a due recheck confirms retention,
  // regardless of the running independent-count/forms bookkeeping below.
  if (isRetainable(existing?.state) && isCheckDue(existing?.retainedCheckAt)) {
    await db
      .update(skillEvidence)
      .set({
        state: "retained",
        lastIndependentAt: new Date(),
        retainedCheckAt: daysFromNow(REVIEW_INTERVAL_DAYS),
        updatedAt: new Date(),
      })
      .where(and(eq(skillEvidence.userId, userId), eq(skillEvidence.skillId, skillId)));
    return;
  }

  const priorForms = existing?.independentFormsSeen ?? [];
  const forms = priorForms.includes(questionVersionId)
    ? priorForms
    : [...priorForms, questionVersionId];
  const correctCount = (existing?.independentCorrectCount ?? 0) + 1;

  const qualifiesNow =
    correctCount >= INDEPENDENT_CORRECT_THRESHOLD && forms.length >= MIN_DISTINCT_FORMS;
  const wasAlreadyIndependent = isRetainable(existing?.state);

  // Already earned: an extra correct answer before the check is due keeps
  // the current label ("demonstrated_independent" or "retained") and
  // schedule as they are — it doesn't re-derive them from qualifiesNow,
  // which would otherwise regress "retained" back to "demonstrated_independent".
  const state = wasAlreadyIndependent
    ? existing!.state
    : qualifiesNow
      ? "demonstrated_independent"
      : (existing?.state ?? "needs_practice");
  const retainedCheckAt =
    !wasAlreadyIndependent && qualifiesNow
      ? daysFromNow(REVIEW_INTERVAL_DAYS)
      : (existing?.retainedCheckAt ?? null);

  await db
    .insert(skillEvidence)
    .values({
      userId,
      skillId,
      state,
      independentCorrectCount: correctCount,
      independentFormsSeen: forms,
      lastIndependentAt: new Date(),
      retainedCheckAt,
    })
    .onConflictDoUpdate({
      target: [skillEvidence.userId, skillEvidence.skillId],
      set: {
        state,
        independentCorrectCount: correctCount,
        independentFormsSeen: forms,
        lastIndependentAt: new Date(),
        retainedCheckAt,
        updatedAt: new Date(),
      },
    });
}
