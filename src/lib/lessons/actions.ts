"use server";

import { eq, and, isNull } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessonProgress, lessonVideos, lessonFeedback } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { recomputeExamReadiness } from "@/lib/mastery/recompute";

const COMPLETION_THRESHOLD = 0.92;

export async function saveVideoProgress(input: {
  lessonVideoId: string;
  positionSeconds: number;
  durationSeconds?: number;
}) {
  const user = await requireUser();
  const positionSeconds = Math.max(0, Math.floor(input.positionSeconds));

  if (input.durationSeconds && input.durationSeconds > 0) {
    await db
      .update(lessonVideos)
      .set({ durationSeconds: Math.floor(input.durationSeconds) })
      .where(
        and(
          eq(lessonVideos.id, input.lessonVideoId),
          isNull(lessonVideos.durationSeconds),
        ),
      );
  }

  const [existing] = await db
    .select()
    .from(lessonProgress)
    .where(
      and(
        eq(lessonProgress.userId, user.id),
        eq(lessonProgress.lessonVideoId, input.lessonVideoId),
      ),
    )
    .limit(1);

  const furthestPositionSeconds = Math.max(
    existing?.furthestPositionSeconds ?? 0,
    positionSeconds,
  );

  const wasAlreadyCompleted = !!existing?.completedAt;
  let completedAt = existing?.completedAt ?? null;
  if (
    !completedAt &&
    input.durationSeconds &&
    input.durationSeconds > 0 &&
    furthestPositionSeconds >= input.durationSeconds * COMPLETION_THRESHOLD
  ) {
    completedAt = new Date();
  }

  await db
    .insert(lessonProgress)
    .values({
      userId: user.id,
      lessonVideoId: input.lessonVideoId,
      lastPositionSeconds: positionSeconds,
      furthestPositionSeconds,
      completedAt,
      updatedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: [lessonProgress.userId, lessonProgress.lessonVideoId],
      set: {
        lastPositionSeconds: positionSeconds,
        furthestPositionSeconds,
        completedAt,
        updatedAt: new Date(),
      },
    });

  if (completedAt && !wasAlreadyCompleted) {
    await recomputeExamReadiness(user.id);
  }

  return { ok: true, completed: !!completedAt };
}

export async function submitLessonFeedback(input: {
  lessonVideoId: string;
  rating: number;
  comment?: string;
}) {
  const user = await requireUser();

  if (input.rating < 1 || input.rating > 5) {
    throw new Error("Rating skal være mellem 1 og 5.");
  }

  await db
    .insert(lessonFeedback)
    .values({
      userId: user.id,
      lessonVideoId: input.lessonVideoId,
      rating: input.rating,
      comment: input.comment,
    })
    .onConflictDoUpdate({
      target: [lessonFeedback.userId, lessonFeedback.lessonVideoId],
      set: { rating: input.rating, comment: input.comment },
    });

  return { ok: true };
}
