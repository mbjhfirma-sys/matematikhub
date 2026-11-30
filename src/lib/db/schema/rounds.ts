import { pgTable, uuid, text, integer, boolean, timestamp, pgEnum, unique, uniqueIndex } from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { users } from "./auth";
import { skills } from "./lessons";
import { questionVersions } from "./practice";

// Spørgsmålssystemet (PDF spec, 2026-11-23): a separate mastery mode from
// practiceSessions/practiceSessionQuestions, not a replacement — the pass
// rule is fundamentally different (practiceSessions accumulates correct
// answers one at a time, replacing a miss with the next question in the
// SAME session; a round here is a locked batch of 6 where any miss ends the
// round and starts an entirely fresh one). Both can coexist per skill; this
// one only applies to skills that opt a question into the round bank via
// questionVersions.includeInRoundBank.
export const roundAttemptStatusEnum = pgEnum("round_attempt_status", ["open", "submitted"]);

// Global "has this user ever seen this question" — written the moment a
// round reserves it (see round-actions.ts), not at submit time, so it holds
// even if the round is abandoned mid-way.
export const questionExposures = pgTable(
  "question_exposures",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    questionVersionId: uuid("question_version_id")
      .notNull()
      .references(() => questionVersions.id, { onDelete: "cascade" }),
    firstSeenAt: timestamp("first_seen_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [unique("question_exposures_unique").on(table.userId, table.questionVersionId)],
);

export const roundAttempts = pgTable(
  "round_attempts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    status: roundAttemptStatusEnum("status").notNull().default("open"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
    submittedAt: timestamp("submitted_at", { mode: "date" }),
  },
  (table) => [
    // "En elev må kun have ét aktivt forsøg pr. underemne ad gangen" —
    // enforced here, not just in application code, so a concurrent
    // double-click/second tab can't create two open rounds (the second
    // insert fails the unique index; the caller catches that and re-selects
    // the existing open round instead — see round-actions.ts).
    uniqueIndex("round_attempts_one_open_per_skill")
      .on(table.userId, table.skillId)
      .where(sql`${table.status} = 'open'`),
  ],
);

export const roundAttemptItems = pgTable(
  "round_attempt_items",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    roundAttemptId: uuid("round_attempt_id")
      .notNull()
      .references(() => roundAttempts.id, { onDelete: "cascade" }),
    questionVersionId: uuid("question_version_id")
      .notNull()
      .references(() => questionVersions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    responseLatex: text("response_latex"),
    isCorrect: boolean("is_correct"),
    hintTierUsed: integer("hint_tier_used").notNull().default(0),
  },
  (table) => [
    unique("round_attempt_items_attempt_question_unique").on(table.roundAttemptId, table.questionVersionId),
    unique("round_attempt_items_attempt_position_unique").on(table.roundAttemptId, table.position),
  ],
);
