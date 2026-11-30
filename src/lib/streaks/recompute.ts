import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { practiceStreaks } from "@/lib/db/schema";

// Tunable, same voice as INDEPENDENT_CORRECT_THRESHOLD in evidence/recompute.ts —
// a starting product rule, not a validated habit-formation model.
const FREEZE_EVERY_N_DAYS = 5;
const MAX_FREEZES = 2;

function toDateOnly(d: Date): string {
  return d.toISOString().slice(0, 10);
}
function daysBetween(a: string, b: string): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / msPerDay);
}

/**
 * Called on any submitted answer (correct or not — showing up is the bar,
 * not being right). A graceful streak: one freeze absorbs a single skipped
 * day, earned every FREEZE_EVERY_N_DAYS of unbroken practice, never
 * purchased. The punishing all-or-nothing version of this mechanic is the
 * most-criticized feature across the interactivity research it came from.
 */
export async function recordActivity(userId: string): Promise<void> {
  const today = toDateOnly(new Date());

  const [existing] = await db
    .select()
    .from(practiceStreaks)
    .where(eq(practiceStreaks.userId, userId))
    .limit(1);

  if (!existing) {
    // onConflictDoNothing rather than a bare insert: a concurrent first-ever
    // call for this user (two tabs racing on the same day) would otherwise
    // throw on the userId unique constraint instead of just losing the race
    // harmlessly — both calls want the same end state (streak = 1, today).
    await db
      .insert(practiceStreaks)
      .values({
        userId,
        currentStreak: 1,
        longestStreak: 1,
        freezesAvailable: 0,
        lastActiveDate: new Date(today),
      })
      .onConflictDoNothing({ target: practiceStreaks.userId });
    return;
  }

  const lastActive = existing.lastActiveDate ? toDateOnly(existing.lastActiveDate) : null;
  if (lastActive === today) return; // already counted today

  const gap = lastActive ? daysBetween(lastActive, today) : Infinity;

  let nextStreak: number;
  let freezesAvailable = existing.freezesAvailable;

  if (gap === 1) {
    nextStreak = existing.currentStreak + 1;
  } else if (gap === 2 && freezesAvailable > 0) {
    freezesAvailable -= 1;
    nextStreak = existing.currentStreak + 1;
  } else {
    nextStreak = 1;
  }

  if (nextStreak > 0 && nextStreak % FREEZE_EVERY_N_DAYS === 0) {
    freezesAvailable = Math.min(MAX_FREEZES, freezesAvailable + 1);
  }

  await db
    .update(practiceStreaks)
    .set({
      currentStreak: nextStreak,
      longestStreak: Math.max(existing.longestStreak, nextStreak),
      freezesAvailable,
      lastActiveDate: new Date(today),
      updatedAt: new Date(),
    })
    .where(eq(practiceStreaks.userId, userId));
}

export async function getStreak(userId: string) {
  const [row] = await db.select().from(practiceStreaks).where(eq(practiceStreaks.userId, userId)).limit(1);
  return row ?? null;
}
