"use server";

import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  practiceSessions,
  practiceSessionQuestions,
  questionVersions,
  exerciseAttemptSteps,
  hints,
  type EquationTransformAnswerKey,
  type ExpressionSimplifyAnswerKey,
} from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { validateExpressionSimplification } from "@/lib/validation/expression-simplify";
import {
  pickNextQuestion,
  pickOrGenerateForDemonstrate,
  toClientQuestion,
  exclusionSetFor,
} from "./service";
import { recordPractiseResult, recordDemonstrateResult } from "@/lib/evidence/recompute";
import { getSuggestedHintTier } from "./failure-patterns";
import { recordActivity } from "@/lib/streaks/recompute";

const HINT_TIER_RANK = { concept: 1, next_step: 2, similar_example: 3 } as const;

/** Dispatches to the right "reliable subset" validator for this question's
 * activityType. error_correction reuses equation_transform's grading
 * (only its display differs — see ErrorCorrectionConfig). */
function gradeSubmission(question: typeof questionVersions.$inferSelect, latex: string) {
  if (question.activityType === "expression_simplify") {
    const answerKey = question.answerKey as ExpressionSimplifyAnswerKey;
    return validateExpressionSimplification({
      studentExpressionLatex: latex,
      targetSimplifiedLatex: answerKey.targetSimplifiedLatex,
    });
  }
  const answerKey = question.answerKey as EquationTransformAnswerKey;
  return validateLinearEquationStep({ studentStepLatex: latex, correctSolutionX: answerKey.solutionX });
}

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

/** Finalizes the current question (correct or given up on) and advances the
 * session — shared by a correct submitAnswer and the explicit skip action. */
async function finalizeAndAdvance(params: {
  row: typeof practiceSessionQuestions.$inferSelect;
  session: typeof practiceSessions.$inferSelect;
  userId: string;
  isCorrect: boolean;
  questionId: string;
}) {
  const { row, session, userId, isCorrect, questionId } = params;

  await db
    .update(practiceSessionQuestions)
    .set({ status: isCorrect ? "answered_correct" : "answered_incorrect", answeredAt: new Date() })
    .where(eq(practiceSessionQuestions.id, row.id));

  if (session.mode === "practise") {
    await recordPractiseResult(userId, session.skillId, row.hintTierUsed > 0);
  } else {
    await recordDemonstrateResult(userId, session.skillId, questionId, isCorrect);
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
      sessionCompleted: true,
      exhausted: false,
      correctCount,
      targetCount: session.targetCorrectCount,
      nextPracticeSessionQuestionId: null,
      nextQuestion: null,
    };
  }

  const withinSessionIds = answeredRows.map((r) => r.questionVersionId);
  const excludeIds = await exclusionSetFor(session.mode, userId, session.skillId, withinSessionIds);
  const next =
    session.mode === "demonstrate"
      ? await pickOrGenerateForDemonstrate(session.skillId, excludeIds)
      : await pickNextQuestion(session.skillId, excludeIds);

  if (!next) {
    return {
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
    sessionCompleted: false,
    exhausted: false,
    correctCount,
    targetCount: session.targetCorrectCount,
    nextPracticeSessionQuestionId: nextRow.id,
    nextQuestion: toClientQuestion(next),
  };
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

  const { result, detailDa } = gradeSubmission(question, input.latex);

  await db.insert(exerciseAttemptSteps).values({
    practiceSessionQuestionId: row.id,
    stepNumber: input.stepNumber,
    content: { latex: input.latex },
    validationResult: result,
  });

  return { validationResult: result, detailDa };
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

  const { result, detailDa } = gradeSubmission(question, input.latex);

  await db.insert(exerciseAttemptSteps).values({
    practiceSessionQuestionId: row.id,
    stepNumber: input.stepNumber,
    content: { latex: input.latex },
    validationResult: result,
  });

  const isCorrect = result === "correct";
  // Streak counts showing up (any submitted answer), not being right —
  // matches the "graceful streak" pattern (Duolingo/Brilliant/Khan) over
  // a perfection-gated one.
  await recordActivity(user.id);

  // Mistake Clinic: a wrong Practise answer stays on the same question so
  // the student can act on the feedback, instead of being moved straight to
  // a new problem. Demonstrate never repairs in place — it finalizes and
  // advances immediately either way, matching its "independent evidence,
  // feedback only after submission" contract.
  if (!isCorrect && session.mode === "practise") {
    const suggestedHintTier = await getSuggestedHintTier(user.id, session.skillId);
    return {
      validationResult: result,
      detailDa,
      isCorrect: false as const,
      canRetry: true as const,
      suggestedHintTier,
    };
  }

  const advance = await finalizeAndAdvance({
    row,
    session,
    userId: user.id,
    isCorrect,
    questionId: question.id,
  });

  return {
    validationResult: result,
    detailDa,
    isCorrect,
    canRetry: false as const,
    suggestedHintTier: null,
    ...advance,
  };
}

/** The Mistake Clinic escape hatch: give up on the current Practise question
 * instead of repairing it, and move on to a fresh one. */
export async function skipQuestion(input: { practiceSessionQuestionId: string }) {
  const user = await requireUser();
  const { row, session, question } = await getPendingContext(
    input.practiceSessionQuestionId,
    user.id,
  );

  if (session.mode !== "practise") {
    throw new Error("Denne handling er kun tilgængelig i øvetilstand.");
  }

  const advance = await finalizeAndAdvance({
    row,
    session,
    userId: user.id,
    isCorrect: false,
    questionId: question.id,
  });

  return advance;
}
