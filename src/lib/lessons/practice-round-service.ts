import { and, asc, desc, eq, isNull, or } from "drizzle-orm";
import { db } from "@/lib/db";
import { exerciseInstances, misconceptionOccurrences, practiceRounds } from "@/lib/db/schema";
import { summarizePracticeRoundInstances, type PracticeRoundSummary } from "./practice-round-summary";

// Release-safety preflight §2 — "distinguish partial or early-stopped
// rounds from target completion": frozen once, at the same moment as the
// rest of the snapshot, so the finished panel can honestly say "you
// reached the goal" vs. "you stopped early" instead of always reporting
// the same generic "N questions done" regardless of why the round closed.
type RoundResultSnapshot = PracticeRoundSummary & { misconceptionLabels: string[]; reachedTarget: boolean };

// UNIFIED LEARNING EXPERIENCE directive §2/§3: "typically 6-10
// substantive problems per lesson... 8 a useful default where
// justified" — replaces the pilot's original 5-question target.
const DEFAULT_TARGET_COUNT = 8;

export type PracticeRoundRow = typeof practiceRounds.$inferSelect;

/**
 * Idempotent: returns this (user, lesson)'s most recent round, open OR
 * finished, if one exists at all — a reload, a second tab, leaving and
 * returning, or simply revisiting the step after finishing all resume
 * here. Revisiting must never silently start a fresh round on top of a
 * finished one: that would bury the results the student just saw and the
 * Demonstrate bridge offered alongside them. Only when NO round exists
 * yet for this (user, lesson) is a new one reserved — same concurrency
 * idiom as rounds/service.ts's getOrStartRound: the partial unique index
 * practice_rounds_one_open_per_lesson rejects a concurrent second insert
 * (onConflictDoNothing turns that into an empty result), and the branch
 * below re-selects whichever row actually won. Starting a genuinely NEW
 * round once one has already finished is `startNewPracticeRound`'s own,
 * explicit job — never implicit in this function.
 */
export async function getOrStartPracticeRound(userId: string, lessonId: string, targetCount = DEFAULT_TARGET_COUNT): Promise<PracticeRoundRow> {
  const forLesson = and(eq(practiceRounds.userId, userId), eq(practiceRounds.lessonId, lessonId));

  const [latest] = await db.select().from(practiceRounds).where(forLesson).orderBy(desc(practiceRounds.startedAt)).limit(1);
  if (latest) return latest;

  const [inserted] = await db.insert(practiceRounds).values({ userId, lessonId, targetCount }).onConflictDoNothing().returning();
  if (inserted) return inserted;

  const [wonByConcurrentRequest] = await db
    .select()
    .from(practiceRounds)
    .where(and(forLesson, isNull(practiceRounds.finishedAt)))
    .orderBy(desc(practiceRounds.startedAt))
    .limit(1);
  if (!wonByConcurrentRequest) throw new Error("lost the practice-round insert race but no concurrent round was found afterward");
  return wonByConcurrentRequest;
}

/**
 * Explicitly starts a fresh round for this (user, lesson), even though a
 * finished one already exists — the student's own "practice more"
 * action, never triggered just by revisiting the step. Safe to call
 * unconditionally: the partial unique index only guards against two
 * OPEN rounds, and by construction there is none (the prior round is
 * already finished) — but guarded with onConflictDoNothing anyway, in
 * case a concurrent request started one first.
 */
export async function startNewPracticeRound(userId: string, lessonId: string, targetCount = DEFAULT_TARGET_COUNT): Promise<PracticeRoundRow> {
  const [inserted] = await db.insert(practiceRounds).values({ userId, lessonId, targetCount }).onConflictDoNothing().returning();
  if (inserted) return inserted;

  const [open] = await db
    .select()
    .from(practiceRounds)
    .where(and(eq(practiceRounds.userId, userId), eq(practiceRounds.lessonId, lessonId), isNull(practiceRounds.finishedAt)))
    .orderBy(desc(practiceRounds.startedAt))
    .limit(1);
  if (!open) throw new Error("lost the practice-round insert race but no concurrent open round was found afterward");
  return open;
}

/** Ownership-checked read of a single round — never trusts a client-
 * supplied roundId without confirming it's this user's own row. Exported
 * so `getOrCreateActiveInstance` (exercise-generation/actions.ts) can
 * verify a client-supplied `practiceRoundId` actually belongs to the
 * requesting user before ever using it to claim an exercise instance —
 * authorization enforced server-side, never trusting the id alone. */
export async function getOwnPracticeRound(roundId: string, userId: string): Promise<PracticeRoundRow> {
  const [row] = await db.select().from(practiceRounds).where(and(eq(practiceRounds.id, roundId), eq(practiceRounds.userId, userId))).limit(1);
  if (!row) throw new Error("practice round not found (or does not belong to this user)");
  return row;
}

/**
 * Release-safety preflight §2 — "validate practice-round ownership,
 * lesson identity, practise mode and open status at the server boundary."
 * Ownership alone (`getOwnPracticeRound`) isn't enough: a client-supplied
 * `practiceRoundId` could in principle belong to a DIFFERENT lesson than
 * the one actually being requested, or already be finished (its snapshot
 * already frozen) — either would let a round-aware caller claim an
 * instance into a round it was never meant to affect. Mode is checked by
 * the caller (`getOrCreateActiveInstance`), since this function has no
 * reason to know about exercise-generation's own mode type.
 */
export async function getOwnOpenPracticeRoundForLesson(roundId: string, userId: string, lessonId: string): Promise<PracticeRoundRow> {
  const round = await getOwnPracticeRound(roundId, userId);
  if (round.lessonId !== lessonId) throw new Error("practice round does not belong to this lesson");
  if (round.finishedAt !== null) throw new Error("practice round is already finished");
  return round;
}

/**
 * Atomic conditional close (directive §3's "atomic database conflict
 * semantics rather than additional read-before-write queries" applies
 * equally well here): sets finishedAt only if it is still null, so a
 * double-click or two tabs finishing the same round concurrently can only
 * ever close it once. Idempotent either way — calling this again on an
 * already-finished round just returns the existing row (with its
 * already-frozen snapshot) unchanged.
 *
 * Release-gate directive §2/§3 ("finished-round results cannot silently
 * change afterward"): the live summary is computed once, here, and
 * written into `resultSnapshot` in the SAME guarded UPDATE that sets
 * `finishedAt` — so from this point on, reading this round's results
 * never re-queries `exercise_instances` again, regardless of what
 * happens to any instance that was (or wasn't) claimed into it later.
 *
 * Curriculum-composition directive §6 — "validate lesson identity when
 * closing a round": `getOwnPracticeRound` only checks that the round
 * belongs to this USER, not that it belongs to the lesson the caller
 * claims to be finishing. `lessonId` closes that gap the same way
 * `getOwnOpenPracticeRoundForLesson` already does for claiming an
 * instance — a round for one lesson must never be closed by a request
 * that only verified the LESSON exists, not that this round is ITS round.
 */
export async function finishPracticeRound(roundId: string, userId: string, lessonId: string): Promise<PracticeRoundRow> {
  const round = await getOwnPracticeRound(roundId, userId);
  if (round.lessonId !== lessonId) throw new Error("practice round does not belong to this lesson");
  if (round.finishedAt !== null) return round;

  const snapshot = await computeLivePracticeRoundSummary(round);
  const [closed] = await db
    .update(practiceRounds)
    .set({ finishedAt: new Date(), resultSnapshot: snapshot })
    .where(and(eq(practiceRounds.id, roundId), eq(practiceRounds.userId, userId), isNull(practiceRounds.finishedAt)))
    .returning();
  if (closed) return closed;
  return getOwnPracticeRound(roundId, userId); // lost the race — the winner's own snapshot stands
}

/**
 * The real, persisted evidence for one round: every `exercise_instances`
 * row explicitly claimed into it via `practice_round_id` (release-gate
 * directive §1) — never a client-reported count, never a createdAt time
 * window. Summarized with the pure projection in practice-round-summary.ts
 * so the categorization logic itself stays unit-testable without a
 * database.
 */
async function computeLivePracticeRoundSummary(round: PracticeRoundRow): Promise<RoundResultSnapshot> {
  const rows = await db
    .select({
      id: exerciseInstances.id,
      isComplete: exerciseInstances.isComplete,
      hintUsed: exerciseInstances.hintUsed,
      studentState: exerciseInstances.studentState,
      totalCount: exerciseInstances.totalCount,
    })
    .from(exerciseInstances)
    .where(eq(exerciseInstances.practiceRoundId, round.id))
    .orderBy(asc(exerciseInstances.createdAt));

  const summary = summarizePracticeRoundInstances(rows);
  const reachedTarget = summary.completedCount >= round.targetCount;
  if (rows.length === 0) return { ...summary, misconceptionLabels: [], reachedTarget };

  const instanceIds = rows.map((r) => r.id);
  const occurrences = await db
    .select({ misconceptionLabel: misconceptionOccurrences.misconceptionLabel })
    .from(misconceptionOccurrences)
    .where(or(...instanceIds.map((id) => eq(misconceptionOccurrences.exerciseInstanceId, id))));
  const misconceptionLabels = [...new Set(occurrences.map((o) => o.misconceptionLabel))];

  return { ...summary, misconceptionLabels, reachedTarget };
}

/**
 * The round's results as the caller should see them: a finished round
 * always reads its frozen `resultSnapshot` (falling back to a live query
 * only for a pre-release round that finished before this column existed
 * — never for one closed by the current `finishPracticeRound`, which
 * always writes it); an open round is always live, since its progress is
 * expected to keep changing until the student finishes or reaches target.
 */
export async function getPracticeRoundSummary(round: PracticeRoundRow): Promise<RoundResultSnapshot> {
  if (round.finishedAt !== null && round.resultSnapshot) return round.resultSnapshot as RoundResultSnapshot;
  return computeLivePracticeRoundSummary(round);
}
