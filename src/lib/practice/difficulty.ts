import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, tracks } from "@/lib/db/schema";

export type DifficultyBand = "foundation" | "core" | "advanced";

const LEVEL_SCORE: Record<string, number> = { c: 1, b: 2, a: 3 };
const YEAR_SCORE: Record<string, number> = { "1g": 1, "2g": 2, "3g": 3 };

/**
 * year x level combined into one 1-5 score, capped at 5 — a 1.g/A student
 * and a 3.g/C student can land in the same band, since scaffolding should
 * follow both how far into the programme a student is and how demanding
 * their mathematics level is, not either alone. Tunable, same voice as
 * FREEZE_EVERY_N_DAYS in streaks/recompute.ts — a starting product rule.
 */
export function scoreToBand(score: number): DifficultyBand {
  if (score <= 2) return "foundation";
  if (score <= 3) return "core";
  return "advanced";
}

/**
 * schoolYear is optional at signup (unlike trackId, which is required) — an
 * unset year defaults to 1g (the most-scaffolded assumption) so a student
 * who skipped it is never handed more complexity than their track level
 * alone would suggest. An unset track (shouldn't happen post-signup-fix,
 * but defensively) defaults to "b", the middle level.
 */
export async function getDifficultyBand(userId: string): Promise<DifficultyBand> {
  const [row] = await db
    .select({ schoolYear: users.schoolYear, level: tracks.level })
    .from(users)
    .leftJoin(tracks, eq(tracks.id, users.trackId))
    .where(eq(users.id, userId))
    .limit(1);

  const levelScore = row?.level ? LEVEL_SCORE[row.level] : LEVEL_SCORE.b;
  const yearScore = row?.schoolYear ? YEAR_SCORE[row.schoolYear] : YEAR_SCORE["1g"];
  const score = Math.min(5, levelScore + yearScore - 1);
  return scoreToBand(score);
}
