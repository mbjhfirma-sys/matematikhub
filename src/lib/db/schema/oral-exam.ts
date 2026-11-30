import { pgTable, uuid, text, integer, boolean, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { tracks } from "./curriculum";

// The real anchor grades the official karakterbeskrivelser are written
// against (12/7/02) — reused here for the student's own self-assessment,
// never an automated grade (the app can't hear a spoken answer).
export const selfGradeEnum = pgEnum("self_grade", ["12", "7", "02"]);

/**
 * One row per real oral exam question, scoped to a specific track (its
 * question bank size and content differ genuinely by level — see
 * tools/seed-oral-exam-questions.ts for the curriculum citations behind
 * each one). Mirrors the real "overskrift + underpunkter" format the
 * official vejledning describes: a topic headline plus sub-points that
 * indicate expected central elements, not a binding checklist.
 */
export const oralExamQuestions = pgTable("oral_exam_questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  trackId: uuid("track_id")
    .notNull()
    .references(() => tracks.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  overskriftDa: text("overskrift_da").notNull(),
  underpunkterDa: jsonb("underpunkter_da").$type<string[]>().notNull(),
  // The real rule requires at least one question per exam rooted in
  // supplerende stof — flagged so the draw logic can guarantee that mix
  // rather than leaving it to chance.
  fromSupplerendeStof: boolean("from_supplerende_stof").notNull().default(false),
  sortOrder: integer("sort_order").notNull().default(0),
});

/**
 * A real, persisted practice attempt — not just client-side state, so a
 * student's prep history survives a refresh and can inform which question
 * to draw next (avoid immediate repeats). The self* fields are the
 * student's own rating of their spoken answer against the three official
 * karakterbeskrivelse dimensions; left null until they fill them in, and
 * never computed or inferred by the app.
 */
export const oralExamAttempts = pgTable("oral_exam_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  questionId: uuid("question_id")
    .notNull()
    .references(() => oralExamQuestions.id, { onDelete: "cascade" }),
  selfDybde: selfGradeEnum("self_dybde"),
  selfSprog: selfGradeEnum("self_sprog"),
  selfBredde: selfGradeEnum("self_bredde"),
  startedAt: timestamp("started_at", { mode: "date" }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { mode: "date" }),
});
