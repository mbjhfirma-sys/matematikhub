import { pgTable, uuid, text, timestamp, unique } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { lessons } from "./lessons";

export const notes = pgTable(
  "notes",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    content: text("content").notNull().default(""),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [unique("notes_user_lesson_unique").on(table.userId, table.lessonId)],
);

// Per-lesson "Discuss" Q&A — same AI-tutor pattern as aiTutorMessages
// (practice.ts), but scoped to a lesson's general content instead of one
// practice question, and its own independent daily-cap bucket (see
// discuss-actions.ts) since the two features shouldn't compete for budget.
export const lessonDiscussionMessages = pgTable("lesson_discussion_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  studentMessage: text("student_message").notNull(),
  responseText: text("response_text").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});
