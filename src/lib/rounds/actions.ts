"use server";

import { and, eq, inArray, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { roundAttempts, roundAttemptItems, questionVersions } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { gradeSingleFieldSubmission } from "@/lib/practice/grading";
import { getOrStartRound, getHintForAttemptItem, type RoundState } from "@/lib/rounds/service";

export async function startOrGetRound(skillId: string): Promise<RoundState> {
  const user = await requireUser();
  return getOrStartRound(user.id, skillId);
}

async function getOwnedOpenAttemptItem(userId: string, attemptItemId: string) {
  const [row] = await db
    .select({ item: roundAttemptItems, attempt: roundAttempts })
    .from(roundAttemptItems)
    .innerJoin(roundAttempts, eq(roundAttempts.id, roundAttemptItems.roundAttemptId))
    .where(and(eq(roundAttemptItems.id, attemptItemId), eq(roundAttempts.userId, userId)))
    .limit(1);
  if (!row || row.attempt.status !== "open") return null;
  return row;
}

export async function saveDraftAnswer(attemptItemId: string, latex: string) {
  const user = await requireUser();
  const row = await getOwnedOpenAttemptItem(user.id, attemptItemId);
  if (!row) throw new Error("Denne runde er ikke længere aktiv.");
  await db.update(roundAttemptItems).set({ responseLatex: latex }).where(eq(roundAttemptItems.id, attemptItemId));
}

export async function getHint(attemptItemId: string, tier: "concept" | "next_step" | "similar_example") {
  const user = await requireUser();
  const hint = await getHintForAttemptItem(user.id, attemptItemId, tier);
  if (!hint) throw new Error("Intet hint tilgængeligt.");
  return hint;
}

export type SubmitRoundResult = {
  passed: boolean;
  items: { attemptItemId: string; isCorrect: boolean; detailDa: string }[];
};

export async function submitRound(attemptId: string): Promise<SubmitRoundResult> {
  const user = await requireUser();

  const [attempt] = await db
    .select()
    .from(roundAttempts)
    .where(and(eq(roundAttempts.id, attemptId), eq(roundAttempts.userId, user.id)))
    .limit(1);
  if (!attempt || attempt.status !== "open") throw new Error("Denne runde er ikke længere aktiv.");

  const items = (await db.select().from(roundAttemptItems).where(eq(roundAttemptItems.roundAttemptId, attemptId))).sort(
    (a, b) => a.position - b.position,
  );
  if (items.some((i) => !i.responseLatex?.trim())) {
    throw new Error("Besvar alle seks spørgsmål, før du afleverer.");
  }

  const questions = await db
    .select()
    .from(questionVersions)
    .where(inArray(questionVersions.id, items.map((i) => i.questionVersionId)));
  const questionsById = new Map(questions.map((q) => [q.id, q]));

  // Grading itself is local (compute-engine, no DB round trip) — the real
  // cost is 6 separate UPDATE statements over this driver's ~150-300ms/call
  // HTTP latency. One batched UPDATE...FROM(VALUES ...) replaces those 6
  // with 1, same reasoning as the mock-exam generation fix.
  const results: SubmitRoundResult["items"] = items.map((item) => {
    const question = questionsById.get(item.questionVersionId);
    if (!question) throw new Error("Spørgsmålet findes ikke længere.");
    const graded = gradeSingleFieldSubmission(question, item.responseLatex!);
    return { attemptItemId: item.id, isCorrect: graded.result === "correct", detailDa: graded.detailDa };
  });

  const valuesList = sql.join(
    results.map((r) => sql`(${r.attemptItemId}::uuid, ${r.isCorrect}::boolean)`),
    sql`, `,
  );
  await db.execute(sql`
    UPDATE round_attempt_items AS rai
    SET is_correct = v.is_correct
    FROM (VALUES ${valuesList}) AS v(id, is_correct)
    WHERE rai.id = v.id
  `);

  await db
    .update(roundAttempts)
    .set({ status: "submitted", submittedAt: new Date() })
    .where(eq(roundAttempts.id, attemptId));

  return { passed: results.every((r) => r.isCorrect), items: results };
}
