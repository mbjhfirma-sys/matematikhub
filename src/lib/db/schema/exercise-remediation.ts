import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { exerciseInstances } from "./exercise-generation";

/**
 * One AI-generated remediation explanation, logged — the dynamic-exercise-
 * generation world's counterpart to `ai_explanations` (which serves the
 * older practice-session/questionVersions subsystem). Only a call that
 * actually produced a usable response is inserted (mirrors `explainStep`'s
 * own behavior), so a row IS the daily-cap unit and the audit trail at
 * once — no separate "attempt log" table.
 *
 * `misconceptionLabel`/`misconceptionConfidence` are stored even though
 * they're derivable from the instance's own params + the family's
 * `buildMisconceptionFeedbackDa`, because that hook can change over time
 * (version bumps, content fixes) — this keeps a record of what the
 * student was actually told, not just what re-deriving it today would say.
 */
export const exerciseRemediations = pgTable("exercise_remediations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  exerciseInstanceId: uuid("exercise_instance_id")
    .notNull()
    .references(() => exerciseInstances.id, { onDelete: "cascade" }),
  studentSubmission: text("student_submission").notNull(),
  misconceptionLabel: text("misconception_label").notNull(),
  misconceptionConfidence: text("misconception_confidence").notNull(),
  responseText: text("response_text").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});
