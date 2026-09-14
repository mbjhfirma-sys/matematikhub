import { pgTable, uuid, jsonb, timestamp, unique } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { skills } from "./lessons";

// The student's evolving composed answer for a written/oral-communication
// skill (Q01/Q03) — a different domain concept from question_versions (a
// bank of interchangeable, never-repeating questions), so it isn't forced
// into practice_sessions. One evolving response per user per skill, same
// shape of decision as `notes`.
export type WrittenPracticeContent = Record<string, string>;

export const writtenPracticeResponses = pgTable(
  "written_practice_responses",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    content: jsonb("content").$type<WrittenPracticeContent>().notNull().default({}),
    // Self-reflection only — never read by evidence logic (brief §4: a
    // self-check is not verification).
    selfCheckedItems: jsonb("self_checked_items").$type<string[]>().notNull().default([]),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    unique("written_practice_responses_user_skill_unique").on(table.userId, table.skillId),
  ],
);
