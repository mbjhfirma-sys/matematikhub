import { pgTable, uuid, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { tracks } from "./curriculum";
import { questionVersions } from "./practice";

export const mockExamStatusEnum = pgEnum("mock_exam_status", ["in_progress", "completed"]);

/**
 * A timed, mixed-topic practice set spanning every delprøve-1-style
 * generator-backed skill currently available for the student's track —
 * deliberately NOT framed as a full-length official exam replica (the real
 * stx exam is 4-5 hours; with only a handful of generator-backed topics
 * seeded so far, pretending to fill that duration would be exactly the
 * kind of fake-functionality this project's rules forbid). durationMinutes
 * is therefore sized to the real number of questions generated, not to the
 * official exam length. C-niveau is excluded entirely at the service layer
 * — stx C has no written exam at all.
 */
export const mockExamSessions = pgTable("mock_exam_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  trackId: uuid("track_id")
    .notNull()
    .references(() => tracks.id, { onDelete: "cascade" }),
  status: mockExamStatusEnum("status").notNull().default("in_progress"),
  durationMinutes: integer("duration_minutes").notNull(),
  startedAt: timestamp("started_at", { mode: "date" }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { mode: "date" }),
});

export const mockExamQuestions = pgTable("mock_exam_questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  mockExamSessionId: uuid("mock_exam_session_id")
    .notNull()
    .references(() => mockExamSessions.id, { onDelete: "cascade" }),
  questionVersionId: uuid("question_version_id")
    .notNull()
    .references(() => questionVersions.id, { onDelete: "cascade" }),
  sequenceNumber: integer("sequence_number").notNull(),
  isCorrect: boolean("is_correct"),
  answeredAt: timestamp("answered_at", { mode: "date" }),
});
