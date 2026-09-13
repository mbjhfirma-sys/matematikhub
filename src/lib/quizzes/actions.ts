"use server";

import { eq, and, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import { quizAttempts, quizAttemptQuestions, questions, quizzes } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { selectOrGenerateNextQuestion, toClientQuestion } from "./service";
import { recomputeTopicMastery, recomputeExamReadiness } from "@/lib/mastery/recompute";

type SubmittedAnswer =
  | { type: "multiple_choice"; selectedOptionId: string }
  | { type: "geogebra"; isCorrect: boolean };

export async function submitAnswer(input: {
  attemptId: string;
  questionId: string;
  answer: SubmittedAnswer;
}) {
  const user = await requireUser();

  const [attempt] = await db
    .select()
    .from(quizAttempts)
    .where(eq(quizAttempts.id, input.attemptId))
    .limit(1);

  if (!attempt || attempt.userId !== user.id) {
    throw new Error("Forsøget blev ikke fundet.");
  }
  if (attempt.status !== "in_progress") {
    throw new Error("Dette forsøg er allerede afsluttet.");
  }

  const [pendingRow] = await db
    .select()
    .from(quizAttemptQuestions)
    .where(
      and(
        eq(quizAttemptQuestions.quizAttemptId, attempt.id),
        eq(quizAttemptQuestions.status, "pending"),
      ),
    )
    .limit(1);

  if (!pendingRow || pendingRow.questionId !== input.questionId) {
    throw new Error("Dette spørgsmål er ikke længere aktivt i forsøget.");
  }

  const [question] = await db
    .select()
    .from(questions)
    .where(eq(questions.id, input.questionId))
    .limit(1);
  if (!question) throw new Error("Spørgsmålet blev ikke fundet.");

  if (input.answer.type !== question.questionType) {
    throw new Error("Svartypen matcher ikke spørgsmålstypen.");
  }

  let isCorrect: boolean;
  let correctOptionId: string | null = null;

  if (input.answer.type === "multiple_choice") {
    if (!question.answerKey) {
      throw new Error("Spørgsmålet mangler et facit.");
    }
    correctOptionId = question.answerKey.correctOptionId;
    isCorrect = correctOptionId === input.answer.selectedOptionId;
  } else {
    // GeoGebra questions are graded client-side against the live applet's
    // construction state — there is no server-side GeoGebra engine to
    // independently re-verify against, so the boolean is trusted here.
    isCorrect = input.answer.isCorrect;
  }

  await db
    .update(quizAttemptQuestions)
    .set({
      status: isCorrect ? "answered_correct" : "answered_incorrect",
      userAnswer: input.answer,
      answeredAt: new Date(),
    })
    .where(eq(quizAttemptQuestions.id, pendingRow.id));

  if (isCorrect) {
    await db
      .update(questions)
      .set({ timesCorrect: sql`${questions.timesCorrect} + 1` })
      .where(eq(questions.id, question.id));
  }

  const answeredRows = await db
    .select()
    .from(quizAttemptQuestions)
    .where(eq(quizAttemptQuestions.quizAttemptId, attempt.id));
  const correctCount = answeredRows.filter(
    (r) => r.status === "answered_correct",
  ).length;

  const result = isCorrect ? ("correct" as const) : ("incorrect" as const);

  if (isCorrect && correctCount >= attempt.targetQuestionCount) {
    await db
      .update(quizAttempts)
      .set({ status: "completed", completedAt: new Date() })
      .where(eq(quizAttempts.id, attempt.id));

    const [quiz] = await db
      .select({ topicId: quizzes.topicId })
      .from(quizzes)
      .where(eq(quizzes.id, attempt.quizId))
      .limit(1);
    if (quiz) {
      await recomputeTopicMastery(user.id, quiz.topicId);
    }
    await recomputeExamReadiness(user.id);

    return {
      result,
      correctOptionId,
      attemptCompleted: true,
      bankExhausted: false,
      correctCount,
      targetCount: attempt.targetQuestionCount,
      nextQuestion: null,
    };
  }

  const excludeIds = answeredRows.map((r) => r.questionId);
  const next = await selectOrGenerateNextQuestion(
    attempt.quizId,
    user.id,
    excludeIds,
  );

  if (next.kind === "exhausted") {
    return {
      result,
      correctOptionId,
      attemptCompleted: false,
      bankExhausted: true,
      correctCount,
      targetCount: attempt.targetQuestionCount,
      nextQuestion: null,
    };
  }

  await db.insert(quizAttemptQuestions).values({
    quizAttemptId: attempt.id,
    questionId: next.question.id,
    sequenceNumber: answeredRows.length + 1,
  });

  return {
    result,
    correctOptionId,
    attemptCompleted: false,
    bankExhausted: false,
    correctCount,
    targetCount: attempt.targetQuestionCount,
    nextQuestion: toClientQuestion(next.question),
  };
}
