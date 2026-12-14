import { sql } from "drizzle-orm";
import { pgTable, uuid, integer, timestamp, uniqueIndex, jsonb } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { lessons } from "./lessons";

/**
 * A persisted guided-practice round over the dynamic exercise-family path
 * (`generated_practice` lesson steps) — learning-experience directive §1:
 * "implement a coherent guided practice round using existing persisted
 * exercise instances and session infrastructure wherever practical."
 *
 * Deliberately NOT a second grading engine or a copy of the legacy
 * round_attempts schema: this table only brackets which already-persisted
 * `exercise_instances` rows actually belong to "this round" — via the
 * explicit `exercise_instances.practice_round_id` foreign key (release-gate
 * directive §1), never a createdAt time window, which a pre-existing
 * unfinished exercise or an unrelated same-lesson practice route could
 * fall into by coincidence. Grading, generation, hint tracking and
 * mastery-evidence recording are untouched and keep living entirely in
 * exercise_instances/skill_evidence.
 */
export const practiceRounds = pgTable(
  "practice_rounds",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    targetCount: integer("target_count").notNull().default(5),
    startedAt: timestamp("started_at", { mode: "date" }).notNull().defaultNow(),
    finishedAt: timestamp("finished_at", { mode: "date" }),
    /**
     * Release-gate directive §2/§3: "finished-round results cannot
     * silently change afterward." Written exactly once, atomically
     * alongside `finishedAt` (see `finishPracticeRound`), from the real
     * persisted evidence at the moment the round closes. A finished
     * round's results are always read from here, never re-derived live —
     * so a later mutation of one of its claimed exercise instances (or,
     * pre-release, a legacy row with no snapshot at all) can never change
     * what the student already saw. Null while the round is still open.
     */
    resultSnapshot: jsonb("result_snapshot"),
  },
  (table) => [
    // Mirrors round_attempts_one_open_per_skill: only one OPEN
    // (finishedAt IS NULL) round per (user, lesson) at a time, enforced in
    // the database so a double-click or a second tab can't create two —
    // the losing concurrent insert is caught with onConflictDoNothing and
    // re-reads the winner, same idiom as getOrStartRound.
    uniqueIndex("practice_rounds_one_open_per_lesson")
      .on(table.userId, table.lessonId)
      .where(sql`${table.finishedAt} IS NULL`),
  ],
);
