import { eq, and, notInArray } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  questionVersions,
  practiceSessions,
  practiceSessionQuestions,
  type EquationTransformConfig,
} from "@/lib/db/schema";

export type ClientQuestion = {
  id: string;
  promptDa: string;
  config: EquationTransformConfig;
};

export function toClientQuestion(q: {
  id: string;
  promptDa: string;
  config: EquationTransformConfig;
}): ClientQuestion {
  return { id: q.id, promptDa: q.promptDa, config: q.config };
}

const PRACTISE_TARGET = 5;
// Matches the independent-evidence threshold in src/lib/evidence/recompute.ts
// so a completed Demonstrate session is exactly what "independent" requires.
const DEMONSTRATE_TARGET = 3;

export async function getAllServedQuestionIds(
  userId: string,
  skillId: string,
): Promise<string[]> {
  const rows = await db
    .select({ questionVersionId: practiceSessionQuestions.questionVersionId })
    .from(practiceSessionQuestions)
    .innerJoin(
      practiceSessions,
      eq(practiceSessions.id, practiceSessionQuestions.practiceSessionId),
    )
    .where(and(eq(practiceSessions.userId, userId), eq(practiceSessions.skillId, skillId)));
  return rows.map((r) => r.questionVersionId);
}

/**
 * Question_versions currently sitting "pending" in ANY in-progress session
 * for this user+skill, regardless of mode. Without this, a question reserved
 * (but not yet answered) by a Demonstrate session could still be handed out
 * by Practise — a student can open Demonstrate before finishing Practise,
 * and the two selections don't otherwise know about each other.
 */
async function getPendingElsewhereQuestionIds(userId: string, skillId: string): Promise<string[]> {
  const rows = await db
    .select({ questionVersionId: practiceSessionQuestions.questionVersionId })
    .from(practiceSessionQuestions)
    .innerJoin(
      practiceSessions,
      eq(practiceSessions.id, practiceSessionQuestions.practiceSessionId),
    )
    .where(
      and(
        eq(practiceSessions.userId, userId),
        eq(practiceSessions.skillId, skillId),
        eq(practiceSessionQuestions.status, "pending"),
      ),
    );
  return rows.map((r) => r.questionVersionId);
}

export async function pickNextQuestion(skillId: string, excludeIds: string[]) {
  const candidates = await db
    .select()
    .from(questionVersions)
    .where(
      excludeIds.length > 0
        ? and(
            eq(questionVersions.skillId, skillId),
            eq(questionVersions.status, "published"),
            notInArray(questionVersions.id, excludeIds),
          )
        : and(eq(questionVersions.skillId, skillId), eq(questionVersions.status, "published")),
    );
  if (candidates.length === 0) return null;
  return candidates[Math.floor(Math.random() * candidates.length)];
}

export type SessionState = {
  session: typeof practiceSessions.$inferSelect;
  practiceSessionQuestionId: string | null;
  currentQuestion: ClientQuestion | null;
  correctCount: number;
  exhausted: boolean;
  hintTierUsed: number;
};

/**
 * Demonstrate mode must never repeat anything the user has seen in ANY
 * prior session for this skill (Practise included) — "fresh questions" per
 * the brief. Practise mode only excludes what's already answered within
 * the current session (it can reuse across sessions).
 */
export async function exclusionSetFor(
  mode: "practise" | "demonstrate",
  userId: string,
  skillId: string,
  withinSessionIds: string[],
): Promise<string[]> {
  const pendingElsewhere = await getPendingElsewhereQuestionIds(userId, skillId);
  if (mode === "practise") {
    return Array.from(new Set([...withinSessionIds, ...pendingElsewhere]));
  }
  const everServed = await getAllServedQuestionIds(userId, skillId);
  return Array.from(new Set([...everServed, ...withinSessionIds, ...pendingElsewhere]));
}

export async function getOrStartPracticeSession(
  skillId: string,
  userId: string,
  mode: "practise" | "demonstrate",
): Promise<SessionState> {
  let [session] = await db
    .select()
    .from(practiceSessions)
    .where(
      and(
        eq(practiceSessions.userId, userId),
        eq(practiceSessions.skillId, skillId),
        eq(practiceSessions.mode, mode),
        eq(practiceSessions.status, "in_progress"),
      ),
    )
    .limit(1);

  if (!session) {
    [session] = await db
      .insert(practiceSessions)
      .values({
        userId,
        skillId,
        mode,
        targetCorrectCount: mode === "practise" ? PRACTISE_TARGET : DEMONSTRATE_TARGET,
      })
      .returning();
  }

  const answeredRows = await db
    .select()
    .from(practiceSessionQuestions)
    .where(eq(practiceSessionQuestions.practiceSessionId, session.id));

  const correctCount = answeredRows.filter((r) => r.status === "answered_correct").length;
  let pendingRow = answeredRows.find((r) => r.status === "pending");
  let exhausted = false;

  if (!pendingRow && session.status === "in_progress") {
    const withinSessionIds = answeredRows.map((r) => r.questionVersionId);
    const excludeIds = await exclusionSetFor(mode, userId, skillId, withinSessionIds);
    const next = await pickNextQuestion(skillId, excludeIds);

    if (next) {
      [pendingRow] = await db
        .insert(practiceSessionQuestions)
        .values({
          practiceSessionId: session.id,
          questionVersionId: next.id,
          sequenceNumber: answeredRows.length + 1,
        })
        .returning();
    } else {
      exhausted = true;
    }
  }

  let currentQuestion: ClientQuestion | null = null;
  if (pendingRow) {
    const [q] = await db
      .select()
      .from(questionVersions)
      .where(eq(questionVersions.id, pendingRow.questionVersionId))
      .limit(1);
    if (q) currentQuestion = toClientQuestion(q);
  }

  return {
    session,
    practiceSessionQuestionId: pendingRow?.id ?? null,
    currentQuestion,
    correctCount,
    exhausted,
    hintTierUsed: pendingRow?.hintTierUsed ?? 0,
  };
}
