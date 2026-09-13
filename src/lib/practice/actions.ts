"use server";

import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  practiceSessions,
  practiceSessionQuestions,
  questionVersions,
  exerciseAttemptSteps,
  hints,
} from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { pickNextQuestion, toClientQuestion, exclusionSetFor } from "./service";
import { recordPractiseResult, recordDemonstrateResult } from "@/lib/evidence/recompute";

const HINT_TIER_RANK = { concept: 1, next_step: 2, similar_example: 3 } as const;

async function getPendingContext(practiceSessionQuestionId: string, userId: string) {
  const [row] = await db
    .select()
    .from(practiceSessionQuestions)
    .where(eq(practiceSessionQuestions.id, practiceSessionQuestionId))
    .limit(1);
  if (!row) throw new Error("Opgaven blev ikke fundet.");
  if (row.status !== "pending") throw new Error("Denne opgave er ikke længere aktiv.");

  const [session] = await db
    .select()
    .from(practiceSessions)
    .where(eq(practiceSessions.id, row.practiceSessionId))
    .limit(1);
  if (!session || session.userId !== userId) throw new Error("Forsøget blev ikke fundet.");

  const [question] = await db
    .select()
    .from(questionVersions)
    .where(eq(questionVersions.id, row.questionVersionId))
    .limit(1);
  if (!question) throw new Error("Spørgsmålet blev ikke fundet.");

  return { row, session, question };
}

export async function checkStep(input: {
  practiceSessionQuestionId: string;
  stepNumber: number;
  latex: string;
}) {
  const user = await requireUser();
  const { row, session, question } = await getPendingContext(
    input.practiceSessionQuestionId,
    user.id,
  );

  if (session.mode !== "practise") {
    throw new Error("Trin-for-trin tjek er kun tilgængeligt i øvetilstand.");
  }

  const validationResult = validateLinearEquationStep({
    studentStepLatex: input.latex,
    correctSolutionX: question.answerKey.solutionX,
  });

  await db.insert(exerciseAttemptSteps).values({
    practiceSessionQuestionId: row.id,
    stepNumber: input.stepNumber,
    content: { latex: input.latex },
    validationResult,
  });

  return { validationResult };
}

export async function useHint(input: {
  practiceSessionQuestionId: string;
  tier: "concept" | "next_step" | "similar_example";
}) {
  const user = await requireUser();
  const { row, session, question } = await getPendingContext(
    input.practiceSessionQuestionId,
    user.id,
  );

  if (session.mode !== "practise") {
    throw new Error("Hints er ikke tilgængelige i denne tilstand.");
  }

  const [hint] = await db
    .select()
    .from(hints)
    .where(and(eq(hints.questionVersionId, question.id), eq(hints.tier, input.tier)))
    .limit(1);
  if (!hint) throw new Error("Intet hint tilgængeligt på dette niveau.");

  const tierRank = HINT_TIER_RANK[input.tier];
  if (tierRank > row.hintTierUsed) {
    await db
      .update(practiceSessionQuestions)
      .set({ hintTierUsed: tierRank })
      .where(eq(practiceSessionQuestions.id, row.id));
  }

  return { contentDa: hint.contentDa };
}

export async function submitAnswer(input: {
  practiceSessionQuestionId: string;
  stepNumber: number;
  latex: string;
}) {
  const user = await requireUser();
  const { row, session, question } = await getPendingContext(
    input.practiceSessionQuestionId,
    user.id,
  );

  const validationResult = validateLinearEquationStep({
    studentStepLatex: input.latex,
    correctSolutionX: question.answerKey.solutionX,
  });

  await db.insert(exerciseAttemptSteps).values({
    practiceSessionQuestionId: row.id,
    stepNumber: input.stepNumber,
    content: { latex: input.latex },
    validationResult,
  });

  const isCorrect = validationResult === "correct";

  await db
    .update(practiceSessionQuestions)
    .set({
      status: isCorrect ? "answered_correct" : "answered_incorrect",
      answeredAt: new Date(),
    })
    .where(eq(practiceSessionQuestions.id, row.id));

  if (session.mode === "practise") {
    await recordPractiseResult(user.id, session.skillId, row.hintTierUsed > 0);
  } else {
    await recordDemonstrateResult(user.id, session.skillId, question.id, isCorrect);
  }

  const answeredRows = await db
    .select()
    .from(practiceSessionQuestions)
    .where(eq(practiceSessionQuestions.practiceSessionId, session.id));
  const correctCount = answeredRows.filter((r) => r.status === "answered_correct").length;

  if (isCorrect && correctCount >= session.targetCorrectCount) {
    await db
      .update(practiceSessions)
      .set({ status: "completed", completedAt: new Date() })
      .where(eq(practiceSessions.id, session.id));

    return {
      validationResult,
      isCorrect,
      sessionCompleted: true,
      exhausted: false,
      correctCount,
      targetCount: session.targetCorrectCount,
      nextPracticeSessionQuestionId: null,
      nextQuestion: null,
    };
  }

  const withinSessionIds = answeredRows.map((r) => r.questionVersionId);
  const excludeIds = await exclusionSetFor(session.mode, user.id, session.skillId, withinSessionIds);
  const next = await pickNextQuestion(session.skillId, excludeIds);

  if (!next) {
    return {
      validationResult,
      isCorrect,
      sessionCompleted: false,
      exhausted: true,
      correctCount,
      targetCount: session.targetCorrectCount,
      nextPracticeSessionQuestionId: null,
      nextQuestion: null,
    };
  }

  const [nextRow] = await db
    .insert(practiceSessionQuestions)
    .values({
      practiceSessionId: session.id,
      questionVersionId: next.id,
      sequenceNumber: answeredRows.length + 1,
    })
    .returning();

  return {
    validationResult,
    isCorrect,
    sessionCompleted: false,
    exhausted: false,
    correctCount,
    targetCount: session.targetCorrectCount,
    nextPracticeSessionQuestionId: nextRow.id,
    nextQuestion: toClientQuestion(next),
  };
}
