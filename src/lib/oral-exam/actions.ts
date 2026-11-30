"use server";

import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { oralExamAttempts } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { drawOralQuestion } from "./service";
import { recordActivity } from "@/lib/streaks/recompute";
import type { SelfGrade } from "./rubric";

export async function startOralQuestion() {
  const user = await requireUser();
  const result = await drawOralQuestion(user.id);
  if (!result) throw new Error("Ingen spørgsmål tilgængelige for dit spor endnu.");
  return result;
}

/** The three fields are the student's own self-assessment against the real
 * karakterbeskrivelse dimensions — never an automated grade, since nothing
 * here actually listens to a spoken answer. Counts toward the real streak
 * the same way submitting a written answer does ("showing up is the bar"). */
export async function submitSelfAssessment(input: {
  attemptId: string;
  selfDybde: SelfGrade;
  selfSprog: SelfGrade;
  selfBredde: SelfGrade;
}) {
  const user = await requireUser();

  const [attempt] = await db
    .select()
    .from(oralExamAttempts)
    .where(and(eq(oralExamAttempts.id, input.attemptId), eq(oralExamAttempts.userId, user.id)))
    .limit(1);
  if (!attempt) throw new Error("Forsøget blev ikke fundet.");

  await db
    .update(oralExamAttempts)
    .set({
      selfDybde: input.selfDybde,
      selfSprog: input.selfSprog,
      selfBredde: input.selfBredde,
      completedAt: new Date(),
    })
    .where(eq(oralExamAttempts.id, attempt.id));

  await recordActivity(user.id);
}
