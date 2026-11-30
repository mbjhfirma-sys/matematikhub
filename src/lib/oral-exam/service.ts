import { eq, and, ne, sql, desc } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, tracks, oralExamQuestions, oralExamAttempts } from "@/lib/db/schema";

export type OralExamContext = {
  trackId: string;
  level: "c" | "b" | "a";
  displayName: string;
  // Real durations from the curriculum: C/B ≈24+24 min, A ≈30+30 min.
  prepMinutes: number;
  examMinutes: number;
  bankSize: number;
};

export async function getOralExamContext(userId: string): Promise<OralExamContext | null> {
  const [fullUser] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
  if (!fullUser?.trackId) return null;

  const [track] = await db.select().from(tracks).where(eq(tracks.id, fullUser.trackId)).limit(1);
  if (!track || track.programme !== "stx") return null;

  const bank = await db
    .select({ id: oralExamQuestions.id })
    .from(oralExamQuestions)
    .where(eq(oralExamQuestions.trackId, track.id));
  if (bank.length === 0) return null;

  return {
    trackId: track.id,
    level: track.level as "c" | "b" | "a",
    displayName: track.displayName,
    prepMinutes: track.level === "a" ? 30 : 24,
    examMinutes: track.level === "a" ? 30 : 24,
    bankSize: bank.length,
  };
}

export type ClientOralQuestion = {
  id: string;
  category: string;
  overskriftDa: string;
  underpunkterDa: string[];
  fromSupplerendeStof: boolean;
};

/** Draws a random question from the student's track bank, excluding only
 * their single most recent draw so two consecutive practice rounds don't
 * repeat the same one — with a bank this small (9-20 questions, matching
 * the real curriculum's own minimums), excluding more than that would
 * exhaust the pool too fast to be useful. */
export async function drawOralQuestion(
  userId: string,
): Promise<{ attemptId: string; question: ClientOralQuestion } | null> {
  const context = await getOralExamContext(userId);
  if (!context) return null;

  const [lastAttempt] = await db
    .select({ questionId: oralExamAttempts.questionId })
    .from(oralExamAttempts)
    .where(eq(oralExamAttempts.userId, userId))
    .orderBy(desc(oralExamAttempts.startedAt))
    .limit(1);

  const conditions = [eq(oralExamQuestions.trackId, context.trackId)];
  if (lastAttempt) conditions.push(ne(oralExamQuestions.id, lastAttempt.questionId));

  let candidates = await db
    .select()
    .from(oralExamQuestions)
    .where(and(...conditions))
    .orderBy(sql`random()`)
    .limit(1);

  // Bank of 1, or every other question was just excluded — fall back to
  // the full track bank rather than returning nothing.
  if (candidates.length === 0) {
    candidates = await db
      .select()
      .from(oralExamQuestions)
      .where(eq(oralExamQuestions.trackId, context.trackId))
      .orderBy(sql`random()`)
      .limit(1);
  }

  const [picked] = candidates;
  if (!picked) return null;

  const [attempt] = await db
    .insert(oralExamAttempts)
    .values({ userId, questionId: picked.id })
    .returning({ id: oralExamAttempts.id });

  return {
    attemptId: attempt.id,
    question: {
      id: picked.id,
      category: picked.category,
      overskriftDa: picked.overskriftDa,
      underpunkterDa: picked.underpunkterDa,
      fromSupplerendeStof: picked.fromSupplerendeStof,
    },
  };
}
