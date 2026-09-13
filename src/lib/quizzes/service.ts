import { eq, and, notInArray, isNull, sql } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  quizzes,
  questions,
  quizAttempts,
  quizAttemptQuestions,
  aiGenerationBatches,
  topics,
  gradeLevels,
  type MultipleChoiceOption,
  type GeoGebraConfig,
} from "@/lib/db/schema";
import {
  generateQuestionsForQuiz,
  MODEL_ID,
  PROMPT_VERSION,
} from "@/lib/ai/generate-questions";

export type ClientQuestion = {
  id: string;
  promptDa: string;
  difficulty: number;
  questionType: "multiple_choice" | "geogebra";
  choices: MultipleChoiceOption[] | null;
  geogebraConfig: GeoGebraConfig | null;
};

export function toClientQuestion(question: {
  id: string;
  promptDa: string;
  difficulty: number;
  questionType: "multiple_choice" | "geogebra";
  choices: MultipleChoiceOption[] | null;
  geogebraConfig: GeoGebraConfig | null;
}): ClientQuestion {
  return {
    id: question.id,
    promptDa: question.promptDa,
    difficulty: question.difficulty,
    questionType: question.questionType,
    choices: question.choices,
    geogebraConfig: question.geogebraConfig,
  };
}

const MAX_ACTIVE_QUESTIONS = 100;
const GENERATION_BATCH_SIZE = 5;

type QuestionRow = typeof questions.$inferSelect;

/**
 * Picks from existing active questions: lowest times_served first, then
 * prefers ones this user has never seen across any past attempt, then random.
 */
export async function pickNextQuestion(
  quizId: string,
  userId: string,
  excludeIds: string[],
): Promise<QuestionRow | null> {
  const candidates = await db
    .select()
    .from(questions)
    .where(
      excludeIds.length > 0
        ? and(
            eq(questions.quizId, quizId),
            eq(questions.status, "active"),
            notInArray(questions.id, excludeIds),
          )
        : and(eq(questions.quizId, quizId), eq(questions.status, "active")),
    );

  if (candidates.length === 0) return null;

  const seenRows = await db
    .select({ questionId: quizAttemptQuestions.questionId })
    .from(quizAttemptQuestions)
    .innerJoin(
      quizAttempts,
      eq(quizAttempts.id, quizAttemptQuestions.quizAttemptId),
    )
    .where(eq(quizAttempts.userId, userId));
  const seenBefore = new Set(seenRows.map((r) => r.questionId));

  const minTimesServed = Math.min(...candidates.map((c) => c.timesServed));
  const topTier = candidates.filter((c) => c.timesServed === minTimesServed);
  const unseenTopTier = topTier.filter((c) => !seenBefore.has(c.id));
  const pool = unseenTopTier.length > 0 ? unseenTopTier : topTier;

  return pool[Math.floor(Math.random() * pool.length)];
}

async function countActiveQuestions(quizId: string): Promise<number> {
  const rows = await db
    .select({ id: questions.id })
    .from(questions)
    .where(and(eq(questions.quizId, quizId), eq(questions.status, "active")));
  return rows.length;
}

async function markServed(questionId: string) {
  await db
    .update(questions)
    .set({ timesServed: sql`${questions.timesServed} + 1` })
    .where(eq(questions.id, questionId));
}

export type SelectResult =
  | { kind: "available"; question: QuestionRow }
  | { kind: "exhausted" };

/**
 * The single call site that decides whether to serve an existing question or
 * generate more. Never generates speculatively — only on true exhaustion of
 * the exclusion-filtered candidate pool, and only up to the 100-question cap.
 */
export async function selectOrGenerateNextQuestion(
  quizId: string,
  userId: string,
  excludeIds: string[],
): Promise<SelectResult> {
  const existing = await pickNextQuestion(quizId, userId, excludeIds);
  if (existing) {
    await markServed(existing.id);
    return { kind: "available", question: existing };
  }

  const activeCount = await countActiveQuestions(quizId);
  if (activeCount >= MAX_ACTIVE_QUESTIONS) {
    return { kind: "exhausted" };
  }

  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.id, quizId))
    .limit(1);
  if (!quiz) return { kind: "exhausted" };

  // Atomic concurrency guard: only one concurrent caller can win the slot.
  // If another request is already generating for this quiz, self-heal on
  // the next request rather than blocking or double-generating here.
  const guard = await db
    .update(quizzes)
    .set({ generationInProgressAt: new Date() })
    .where(and(eq(quizzes.id, quizId), isNull(quizzes.generationInProgressAt)))
    .returning({ id: quizzes.id });

  if (guard.length === 0) {
    return { kind: "exhausted" };
  }

  try {
    const [topicRow] = await db
      .select({
        titleDa: topics.titleDa,
        descriptionDa: topics.descriptionDa,
        difficultyLevel: topics.difficultyLevel,
        gradeDisplayNameDa: gradeLevels.displayNameDa,
      })
      .from(topics)
      .innerJoin(gradeLevels, eq(gradeLevels.id, topics.gradeLevelId))
      .where(eq(topics.id, quiz.topicId))
      .limit(1);
    if (!topicRow) return { kind: "exhausted" };

    const existingQuestions = await db
      .select({ promptDa: questions.promptDa })
      .from(questions)
      .where(eq(questions.quizId, quizId));

    const batchSize = Math.min(
      GENERATION_BATCH_SIZE,
      MAX_ACTIVE_QUESTIONS - activeCount,
    );

    const [batch] = await db
      .insert(aiGenerationBatches)
      .values({
        quizId,
        modelId: MODEL_ID,
        promptVersion: PROMPT_VERSION,
        requestedCount: batchSize,
        returnedCount: 0,
      })
      .returning();

    let generated;
    try {
      generated = await generateQuestionsForQuiz({
        count: batchSize,
        topic: topicRow,
        existingStems: existingQuestions.map((q) => q.promptDa),
      });
    } catch {
      // Generation failed even after its internal retry. The batch row
      // stays at returnedCount 0 as an audit trail of the failed attempt.
      return { kind: "exhausted" };
    }

    if (generated.length === 0) {
      return { kind: "exhausted" };
    }

    const inserted = await db
      .insert(questions)
      .values(
        generated.map((q) => ({
          quizId,
          promptDa: q.promptDa,
          difficulty: q.difficulty,
          choices: q.choices,
          answerKey: { correctOptionId: q.correctOptionId },
          isAiGenerated: true,
          aiGenerationBatchId: batch.id,
        })),
      )
      .returning();

    await db
      .update(aiGenerationBatches)
      .set({ returnedCount: inserted.length })
      .where(eq(aiGenerationBatches.id, batch.id));

    const excludeSet = new Set(excludeIds);
    const pick = inserted.find((q) => !excludeSet.has(q.id)) ?? inserted[0];
    await markServed(pick.id);

    return { kind: "available", question: pick };
  } finally {
    await db
      .update(quizzes)
      .set({ generationInProgressAt: null })
      .where(eq(quizzes.id, quizId));
  }
}

export type AttemptState = {
  attempt: typeof quizAttempts.$inferSelect;
  currentQuestion: ClientQuestion | null;
  correctCount: number;
  bankExhausted: boolean;
};

export async function getOrStartAttempt(
  quizId: string,
  userId: string,
): Promise<AttemptState> {
  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.id, quizId))
    .limit(1);
  if (!quiz) throw new Error("Quiz not found");

  let [attempt] = await db
    .select()
    .from(quizAttempts)
    .where(
      and(
        eq(quizAttempts.userId, userId),
        eq(quizAttempts.quizId, quizId),
        eq(quizAttempts.status, "in_progress"),
      ),
    )
    .limit(1);

  if (!attempt) {
    [attempt] = await db
      .insert(quizAttempts)
      .values({
        userId,
        quizId,
        targetQuestionCount: quiz.questionsPerAttempt,
      })
      .returning();
  }

  const answeredRows = await db
    .select()
    .from(quizAttemptQuestions)
    .where(eq(quizAttemptQuestions.quizAttemptId, attempt.id));

  const correctCount = answeredRows.filter(
    (r) => r.status === "answered_correct",
  ).length;

  let pendingRow = answeredRows.find((r) => r.status === "pending");
  let bankExhausted = false;

  if (!pendingRow && attempt.status === "in_progress") {
    const excludeIds = answeredRows.map((r) => r.questionId);
    const result = await selectOrGenerateNextQuestion(
      quizId,
      userId,
      excludeIds,
    );

    if (result.kind === "available") {
      [pendingRow] = await db
        .insert(quizAttemptQuestions)
        .values({
          quizAttemptId: attempt.id,
          questionId: result.question.id,
          sequenceNumber: answeredRows.length + 1,
        })
        .returning();
    } else {
      bankExhausted = true;
    }
  }

  let currentQuestion: ClientQuestion | null = null;
  if (pendingRow) {
    const [q] = await db
      .select()
      .from(questions)
      .where(eq(questions.id, pendingRow.questionId))
      .limit(1);
    if (q) currentQuestion = toClientQuestion(q);
  }

  return { attempt, currentQuestion, correctCount, bankExhausted };
}
