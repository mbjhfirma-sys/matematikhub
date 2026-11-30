"use server";

import { eq, and, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { mockExamSessions, mockExamQuestions, questionVersions, type ModellingTaskAnswerKey } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { gradeSingleFieldSubmission } from "@/lib/practice/grading";
import { validateModellingTask } from "@/lib/validation/modelling-task";
import { startMockExam as startMockExamService } from "./service";
import { recordActivity } from "@/lib/streaks/recompute";

export async function startMockExam() {
  const user = await requireUser();
  const result = await startMockExamService(user.id);
  if (!result) throw new Error("Øvelsesprøven er ikke tilgængelig for dit niveau endnu.");
  return result;
}

async function getOwnedPendingQuestion(mockExamQuestionId: string, userId: string) {
  const [questionRow] = await db
    .select()
    .from(mockExamQuestions)
    .where(eq(mockExamQuestions.id, mockExamQuestionId))
    .limit(1);
  if (!questionRow) throw new Error("Spørgsmålet blev ikke fundet.");
  if (questionRow.answeredAt) throw new Error("Dette spørgsmål er allerede besvaret.");

  const [session] = await db
    .select()
    .from(mockExamSessions)
    .where(eq(mockExamSessions.id, questionRow.mockExamSessionId))
    .limit(1);
  if (!session || session.userId !== userId) throw new Error("Øvelsesprøven blev ikke fundet.");

  const [question] = await db
    .select()
    .from(questionVersions)
    .where(eq(questionVersions.id, questionRow.questionVersionId))
    .limit(1);
  if (!question) throw new Error("Spørgsmålet blev ikke fundet.");

  return { questionRow, question };
}

export async function submitMockExamAnswer(input: { mockExamQuestionId: string; latex: string }) {
  const user = await requireUser();
  const { questionRow, question } = await getOwnedPendingQuestion(input.mockExamQuestionId, user.id);

  const { result } = gradeSingleFieldSubmission(question, input.latex);
  const isCorrect = result === "correct";

  await db
    .update(mockExamQuestions)
    .set({ isCorrect, answeredAt: new Date() })
    .where(eq(mockExamQuestions.id, questionRow.id));

  return { isCorrect };
}

export async function submitMockExamModellingAnswer(input: {
  mockExamQuestionId: string;
  ratePercentRaw: string;
  predictedValueRaw: string;
  isGrowth: boolean | null;
}) {
  const user = await requireUser();
  const { questionRow, question } = await getOwnedPendingQuestion(input.mockExamQuestionId, user.id);
  if (question.activityType !== "modelling_task") throw new Error("Forkert opgavetype.");

  const answerKey = question.answerKey as ModellingTaskAnswerKey;
  const { result } = validateModellingTask(
    { ratePercentRaw: input.ratePercentRaw, predictedValueRaw: input.predictedValueRaw, isGrowth: input.isGrowth },
    answerKey,
  );
  const isCorrect = result === "correct";

  await db
    .update(mockExamQuestions)
    .set({ isCorrect, answeredAt: new Date() })
    .where(eq(mockExamQuestions.id, questionRow.id));

  return { isCorrect };
}

export async function finishMockExam(sessionId: string) {
  const user = await requireUser();

  const [session] = await db
    .select()
    .from(mockExamSessions)
    .where(and(eq(mockExamSessions.id, sessionId), eq(mockExamSessions.userId, user.id)))
    .limit(1);
  if (!session) throw new Error("Øvelsesprøven blev ikke fundet.");

  await db
    .update(mockExamSessions)
    .set({ status: "completed", completedAt: new Date() })
    .where(eq(mockExamSessions.id, sessionId));

  const allQuestions = await db
    .select()
    .from(mockExamQuestions)
    .where(eq(mockExamQuestions.mockExamSessionId, sessionId));
  const answered = allQuestions.filter((q) => q.answeredAt !== null);
  const correctCount = answered.filter((q) => q.isCorrect).length;
  const unanswered = await db
    .select({ id: mockExamQuestions.id })
    .from(mockExamQuestions)
    .where(and(eq(mockExamQuestions.mockExamSessionId, sessionId), isNull(mockExamQuestions.answeredAt)));

  // Counts toward the real streak the same way any other submitted
  // attempt does — no XP, though: xp_events is keyed to practice_session_
  // questions specifically, a different table from mock_exam_questions, so
  // awarding it here would need a schema change rather than reusing what
  // already exists.
  if (answered.length > 0) await recordActivity(user.id);

  return {
    totalQuestions: allQuestions.length,
    answeredCount: answered.length,
    unansweredCount: unanswered.length,
    correctCount,
  };
}
