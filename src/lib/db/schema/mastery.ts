import { pgTable, uuid, real, integer, timestamp, jsonb, unique } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { topics } from "./lessons";

export const topicMastery = pgTable(
  "topic_mastery",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    masteryScore: real("mastery_score").notNull().default(0),
    attemptsCount: integer("attempts_count").notNull().default(0),
    correctRate: real("correct_rate").notNull().default(0),
    lastPracticedAt: timestamp("last_practiced_at", { mode: "date" }),
  },
  (table) => [unique("topic_mastery_user_topic_unique").on(table.userId, table.topicId)],
);

export const examReadinessScores = pgTable("exam_readiness_scores", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .unique()
    .references(() => users.id, { onDelete: "cascade" }),
  overallScore: real("overall_score").notNull(),
  inputsSnapshot: jsonb("inputs_snapshot").notNull(),
  computedAt: timestamp("computed_at", { mode: "date" }).notNull().defaultNow(),
});
