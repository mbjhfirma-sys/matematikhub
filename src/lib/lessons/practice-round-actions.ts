"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { finishPracticeRound, getOrStartPracticeRound, getPracticeRoundSummary, startNewPracticeRound, type PracticeRoundRow } from "./practice-round-service";

export type PracticeRoundState = {
  roundId: string;
  targetCount: number;
  finished: boolean;
  completedCount: number;
  firstTryCount: number;
  retriedCount: number;
  assistedCount: number;
  misconceptionLabels: string[];
  // Release-safety preflight §2 — frozen in the snapshot at finish time
  // (practice-round-service.ts), so the UI can tell a genuinely completed
  // round from one the student stopped early, instead of always showing
  // the same "N questions done" regardless of why it closed.
  reachedTarget: boolean;
};

/**
 * Release-gate directive §2 — "ensure the five-question target has
 * meaningful behavior": once real persisted evidence shows the student
 * has reached `targetCount`, the round closes itself here rather than
 * silently letting "Næste opgave" generate a 6th, 7th, ... question past
 * the target with no round ever finishing on its own. Stopping BEFORE
 * the target stays the student's own explicit choice
 * (`finishPracticeRoundAction`'s "Jeg er færdig" button); reaching it is
 * not a choice to make, it's the round's own completion condition.
 */
async function toState(round: PracticeRoundRow): Promise<PracticeRoundState> {
  if (round.finishedAt === null) {
    const summary = await getPracticeRoundSummary(round);
    if (summary.completedCount >= round.targetCount) {
      const finished = await finishPracticeRound(round.id, round.userId, round.lessonId);
      return toState(finished);
    }
    return { roundId: round.id, targetCount: round.targetCount, finished: false, ...summary };
  }
  const summary = await getPracticeRoundSummary(round);
  return { roundId: round.id, targetCount: round.targetCount, finished: true, ...summary };
}

async function requireOwnLesson(lessonId: string): Promise<void> {
  const [lesson] = await db.select({ id: lessons.id }).from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) throw new Error("Lektionen findes ikke.");
}

/** Called on mount by PracticeSession — resumes the student's existing
 * open round for this lesson (surviving reload / leaving and returning),
 * or starts a fresh one, and returns its real persisted progress so far. */
export async function getPracticeRoundStateAction(lessonId: string): Promise<PracticeRoundState> {
  const user = await requireUser();
  await requireOwnLesson(lessonId);
  const round = await getOrStartPracticeRound(user.id, lessonId);
  return toState(round);
}

/** Closes the student's current open round for this lesson, then returns
 * its final, persisted summary. Idempotent — finishing an already-
 * finished round just returns that same summary unchanged. */
export async function finishPracticeRoundAction(lessonId: string, roundId: string): Promise<PracticeRoundState> {
  const user = await requireUser();
  await requireOwnLesson(lessonId);
  const round = await finishPracticeRound(roundId, user.id, lessonId);
  return toState(round);
}

/** The student's own explicit "practice more" action after a round has
 * finished — never triggered just by reloading or revisiting the step
 * (that stays on getPracticeRoundStateAction's resume behavior). */
export async function startNewPracticeRoundAction(lessonId: string): Promise<PracticeRoundState> {
  const user = await requireUser();
  await requireOwnLesson(lessonId);
  const round = await startNewPracticeRound(user.id, lessonId);
  return toState(round);
}
