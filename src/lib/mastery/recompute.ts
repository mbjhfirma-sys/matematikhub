import { eq, and, inArray, gte, lt } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  quizAttemptQuestions,
  quizAttempts,
  quizzes,
  topicMastery,
  examReadinessScores,
  lessons,
  lessonProgress,
  lessonVideos,
  topics,
  users,
} from "@/lib/db/schema";

const ANSWERED_STATUSES = ["answered_correct", "answered_incorrect"] as const;
const MASTERY_CONFIDENCE_THRESHOLD = 10;
const AVG_SECONDS_PER_QUESTION = 45;
const ENGAGEMENT_BASELINE_MINUTES = 120;
const RECENT_WINDOW_DAYS = 14;
const STALE_AFTER_MS = 60 * 60 * 1000;

function daysAgo(n: number): Date {
  return new Date(Date.now() - n * 24 * 60 * 60 * 1000);
}

/** A small, display-only decay — never persisted — reflecting likely forgetting. */
export function applyRetentionDecay(masteryScore: number, lastPracticedAt: Date | null): number {
  if (!lastPracticedAt) return masteryScore;
  const daysSince = (Date.now() - lastPracticedAt.getTime()) / (1000 * 60 * 60 * 24);
  if (daysSince <= 30) return masteryScore;
  if (daysSince <= 60) return masteryScore * 0.85;
  return masteryScore * 0.7;
}

export async function recomputeTopicMastery(userId: string, topicId: string) {
  const rows = await db
    .select({
      status: quizAttemptQuestions.status,
      answeredAt: quizAttemptQuestions.answeredAt,
    })
    .from(quizAttemptQuestions)
    .innerJoin(quizAttempts, eq(quizAttempts.id, quizAttemptQuestions.quizAttemptId))
    .innerJoin(quizzes, eq(quizzes.id, quizAttempts.quizId))
    .where(
      and(
        eq(quizAttempts.userId, userId),
        eq(quizzes.topicId, topicId),
        inArray(quizAttemptQuestions.status, ANSWERED_STATUSES),
      ),
    );

  const answeredCount = rows.length;
  const correctCount = rows.filter((r) => r.status === "answered_correct").length;
  const correctRate = answeredCount > 0 ? correctCount / answeredCount : 0;

  const completedAttempts = await db
    .select({ id: quizAttempts.id })
    .from(quizAttempts)
    .innerJoin(quizzes, eq(quizzes.id, quizAttempts.quizId))
    .where(
      and(
        eq(quizAttempts.userId, userId),
        eq(quizzes.topicId, topicId),
        eq(quizAttempts.status, "completed"),
      ),
    );

  const masteryScore =
    100 * correctRate * Math.min(1, answeredCount / MASTERY_CONFIDENCE_THRESHOLD);

  const lastPracticedAt = rows.reduce<Date | null>((latest, r) => {
    if (!r.answeredAt) return latest;
    return !latest || r.answeredAt > latest ? r.answeredAt : latest;
  }, null);

  await db
    .insert(topicMastery)
    .values({
      userId,
      topicId,
      masteryScore,
      attemptsCount: completedAttempts.length,
      correctRate,
      lastPracticedAt,
    })
    .onConflictDoUpdate({
      target: [topicMastery.userId, topicMastery.topicId],
      set: { masteryScore, attemptsCount: completedAttempts.length, correctRate, lastPracticedAt },
    });
}

async function computeAccuracy(userId: string): Promise<number> {
  const rows = await db
    .select({ status: quizAttemptQuestions.status })
    .from(quizAttemptQuestions)
    .innerJoin(quizAttempts, eq(quizAttempts.id, quizAttemptQuestions.quizAttemptId))
    .where(and(eq(quizAttempts.userId, userId), inArray(quizAttemptQuestions.status, ANSWERED_STATUSES)));

  if (rows.length === 0) return 0;
  return rows.filter((r) => r.status === "answered_correct").length / rows.length;
}

async function computeMasteryAverage(userId: string): Promise<number> {
  const rows = await db.select().from(topicMastery).where(eq(topicMastery.userId, userId));
  if (rows.length === 0) return 0;
  return rows.reduce((sum, r) => sum + r.masteryScore, 0) / rows.length / 100;
}

async function computeCoverage(userId: string): Promise<number> {
  const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);

  const allLessons = await db
    .select({ id: lessons.id, topicId: lessons.topicId })
    .from(lessons)
    .innerJoin(topics, eq(topics.id, lessons.topicId))
    .where(
      user?.gradeLevelId
        ? and(eq(lessons.published, true), eq(topics.gradeLevelId, user.gradeLevelId))
        : eq(lessons.published, true),
    );

  if (allLessons.length === 0) return 0;

  const completedRows = await db
    .select({ lessonVideoId: lessonProgress.lessonVideoId })
    .from(lessonProgress)
    .innerJoin(lessonVideos, eq(lessonVideos.id, lessonProgress.lessonVideoId))
    .where(and(eq(lessonProgress.userId, userId), inArray(lessonVideos.lessonId, allLessons.map((l) => l.id))));

  const completedLessonVideoIds = new Set(
    (
      await db
        .select({ id: lessonVideos.id, lessonId: lessonVideos.lessonId })
        .from(lessonVideos)
        .where(inArray(lessonVideos.lessonId, allLessons.map((l) => l.id)))
    )
      .filter((v) => completedRows.some((c) => c.lessonVideoId === v.id))
      .map((v) => v.lessonId),
  );

  return completedLessonVideoIds.size / allLessons.length;
}

async function computeRecency(userId: string): Promise<number> {
  const recentRows = await db
    .select({ status: quizAttemptQuestions.status })
    .from(quizAttemptQuestions)
    .innerJoin(quizAttempts, eq(quizAttempts.id, quizAttemptQuestions.quizAttemptId))
    .where(
      and(
        eq(quizAttempts.userId, userId),
        inArray(quizAttemptQuestions.status, ANSWERED_STATUSES),
        gte(quizAttemptQuestions.answeredAt, daysAgo(RECENT_WINDOW_DAYS)),
      ),
    );

  if (recentRows.length === 0) return 0;
  const recentAccuracy =
    recentRows.filter((r) => r.status === "answered_correct").length / recentRows.length;

  const priorRows = await db
    .select({ status: quizAttemptQuestions.status })
    .from(quizAttemptQuestions)
    .innerJoin(quizAttempts, eq(quizAttempts.id, quizAttemptQuestions.quizAttemptId))
    .where(
      and(
        eq(quizAttempts.userId, userId),
        inArray(quizAttemptQuestions.status, ANSWERED_STATUSES),
        gte(quizAttemptQuestions.answeredAt, daysAgo(2 * RECENT_WINDOW_DAYS)),
        lt(quizAttemptQuestions.answeredAt, daysAgo(RECENT_WINDOW_DAYS)),
      ),
    );

  if (priorRows.length === 0) return recentAccuracy;

  const priorAccuracy =
    priorRows.filter((r) => r.status === "answered_correct").length / priorRows.length;

  const adjusted = recentAccuracy + (recentAccuracy - priorAccuracy) * 0.5;
  return Math.min(1, Math.max(0, adjusted));
}

async function computeEngagement(userId: string): Promise<number> {
  const progressRows = await db
    .select({ furthestPositionSeconds: lessonProgress.furthestPositionSeconds })
    .from(lessonProgress)
    .where(eq(lessonProgress.userId, userId));
  const videoSeconds = progressRows.reduce((sum, r) => sum + r.furthestPositionSeconds, 0);

  const answeredCount = (
    await db
      .select({ status: quizAttemptQuestions.status })
      .from(quizAttemptQuestions)
      .innerJoin(quizAttempts, eq(quizAttempts.id, quizAttemptQuestions.quizAttemptId))
      .where(and(eq(quizAttempts.userId, userId), inArray(quizAttemptQuestions.status, ANSWERED_STATUSES)))
  ).length;

  const totalSeconds = videoSeconds + answeredCount * AVG_SECONDS_PER_QUESTION;
  const totalMinutes = totalSeconds / 60;

  if (totalMinutes <= 0) return 0;
  const score = Math.log(1 + totalMinutes) / Math.log(1 + ENGAGEMENT_BASELINE_MINUTES);
  return Math.min(1, score);
}

export async function computeExamReadiness(userId: string) {
  const [accuracyRate, masteryAvg, coverageRate, recencyRate, engagementRate] = await Promise.all([
    computeAccuracy(userId),
    computeMasteryAverage(userId),
    computeCoverage(userId),
    computeRecency(userId),
    computeEngagement(userId),
  ]);

  const weights = { accuracy: 0.3, mastery: 0.25, coverage: 0.15, recency: 0.15, engagement: 0.15 };

  const overallScore = Math.round(
    100 *
      (weights.accuracy * accuracyRate +
        weights.mastery * masteryAvg +
        weights.coverage * coverageRate +
        weights.recency * recencyRate +
        weights.engagement * engagementRate),
  );

  const inputsSnapshot = {
    accuracyRate,
    masteryAvg,
    coverageRate,
    recencyRate,
    engagementRate,
    weights,
  };

  return { overallScore, inputsSnapshot };
}

export async function recomputeExamReadiness(userId: string) {
  const { overallScore, inputsSnapshot } = await computeExamReadiness(userId);

  await db
    .insert(examReadinessScores)
    .values({ userId, overallScore, inputsSnapshot, computedAt: new Date() })
    .onConflictDoUpdate({
      target: examReadinessScores.userId,
      set: { overallScore, inputsSnapshot, computedAt: new Date() },
    });

  return { overallScore, inputsSnapshot };
}

/** Lazy fallback for page rendering: recompute only if there's no cached row or it's gone stale. */
export async function getOrRefreshExamReadiness(userId: string) {
  const [existing] = await db
    .select()
    .from(examReadinessScores)
    .where(eq(examReadinessScores.userId, userId))
    .limit(1);

  if (existing && Date.now() - existing.computedAt.getTime() < STALE_AFTER_MS) {
    return existing;
  }

  const { overallScore, inputsSnapshot } = await recomputeExamReadiness(userId);
  return { userId, overallScore, inputsSnapshot, computedAt: new Date() };
}
