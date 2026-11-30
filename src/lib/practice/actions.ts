"use server";

import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  practiceSessions,
  practiceSessionQuestions,
  questionVersions,
  exerciseAttemptSteps,
  hints,
  xpEvents,
  type ModellingTaskAnswerKey,
} from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { validateModellingTask } from "@/lib/validation/modelling-task";
import { gradeSingleFieldSubmission } from "./grading";
import {
  pickOrGenerateForDemonstrate,
  pickOrGenerateForPractise,
  toClientQuestion,
  exclusionSetFor,
  getOrStartPracticeSession,
} from "./service";
import { recordPractiseResult, recordDemonstrateResult } from "@/lib/evidence/recompute";
import { getSuggestedHintTier } from "./failure-patterns";
import { recordActivity } from "@/lib/streaks/recompute";
import { XP_PER_CORRECT_ANSWER } from "@/lib/xp/constants";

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

  // Guard the transition atomically on the row still being "pending" — a
  // double-click or two tabs can both pass getPendingContext's earlier read
  // before either write lands. Only the request whose UPDATE actually
  // affects a row gets to record evidence/streaks and advance the session;
  // the loser reports the state the winner already produced instead of
  // double-processing (double-counted evidence, two "next question" rows).
  const [updated] = await db
    .update(practiceSessionQuestions)
    .set({ status: isCorrect ? "answered_correct" : "answered_incorrect", answeredAt: new Date() })
    .where(and(eq(practiceSessionQuestions.id, row.id), eq(practiceSessionQuestions.status, "pending")))
    .returning();

  if (!updated) {
    const state = await getOrStartPracticeSession(session.skillId, userId, session.mode);
    return {
      sessionCompleted: state.session.status === "completed",
      exhausted: state.exhausted,
      correctCount: state.correctCount,
      targetCount: state.session.targetCorrectCount,
      nextPracticeSessionQuestionId: state.practiceSessionQuestionId,
      nextQuestion: state.currentQuestion,
    };
  }

  if (session.mode === "practise") {
    await recordPractiseResult(userId, session.skillId, row.hintTierUsed > 0);
  } else {
    await recordDemonstrateResult(userId, session.skillId, questionId, isCorrect);
  }

  if (isCorrect) {
    // onConflictDoNothing is defense in depth, not the only guard — the
    // UPDATE above already only lets one of a racing double-submit through.
    await db
      .insert(xpEvents)
      .values({ userId, practiceSessionQuestionId: row.id, amount: XP_PER_CORRECT_ANSWER })
      .onConflictDoNothing({ target: xpEvents.practiceSessionQuestionId });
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
      ? await pickOrGenerateForDemonstrate(session.skillId, excludeIds, userId)
      : await pickOrGenerateForPractise(session.skillId, excludeIds, userId);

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

  const { result, detailDa } = gradeSingleFieldSubmission(question, input.latex);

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

  const { result, detailDa } = gradeSingleFieldSubmission(question, input.latex);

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

/** modelling_task's own submit path — a different input shape (three
 * fields, not one LaTeX string) than every other activity type, so it
 * can't share submitAnswer's signature, but reuses the exact same
 * getPendingContext/finalizeAndAdvance plumbing so it participates in the
 * same session/XP/streak/evidence pipeline as everything else. */
export async function submitModellingAnswer(input: {
  practiceSessionQuestionId: string;
  ratePercentRaw: string;
  predictedValueRaw: string;
  isGrowth: boolean | null;
}) {
  const user = await requireUser();
  const { row, session, question } = await getPendingContext(input.practiceSessionQuestionId, user.id);
  if (question.activityType !== "modelling_task") {
    throw new Error("Denne opgave er ikke en modelleringsopgave.");
  }

  const answerKey = question.answerKey as ModellingTaskAnswerKey;
  const { result, detailDa, fieldResults } = validateModellingTask(
    { ratePercentRaw: input.ratePercentRaw, predictedValueRaw: input.predictedValueRaw, isGrowth: input.isGrowth },
    answerKey,
  );

  await db.insert(exerciseAttemptSteps).values({
    practiceSessionQuestionId: row.id,
    stepNumber: 1,
    content: {
      latex: `r=${input.ratePercentRaw}%, forudsigelse=${input.predictedValueRaw}, ${input.isGrowth ? "vækst" : "aftagende"}`,
    },
    validationResult: result,
  });

  const isCorrect = result === "correct";
  await recordActivity(user.id);

  if (!isCorrect && session.mode === "practise") {
    const suggestedHintTier = await getSuggestedHintTier(user.id, session.skillId);
    return {
      validationResult: result,
      detailDa,
      fieldResults,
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
    fieldResults,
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
