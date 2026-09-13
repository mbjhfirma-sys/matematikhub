import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  uniqueIndex,
  pgEnum,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { topics } from "./lessons";
import { users } from "./auth";

export const questionTypeEnum = pgEnum("question_type", [
  "multiple_choice",
  "geogebra",
]);
export const questionStatusEnum = pgEnum("question_status", [
  "active",
  "retired",
]);
export const quizAttemptStatusEnum = pgEnum("quiz_attempt_status", [
  "in_progress",
  "completed",
]);
export const quizAttemptQuestionStatusEnum = pgEnum(
  "quiz_attempt_question_status",
  ["pending", "answered_correct", "answered_incorrect"],
);

export const quizzes = pgTable("quizzes", {
  id: uuid("id").primaryKey().defaultRandom(),
  topicId: uuid("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  titleDa: text("title_da").notNull(),
  questionsPerAttempt: integer("questions_per_attempt").notNull().default(6),
  generationInProgressAt: timestamp("generation_in_progress_at", {
    mode: "date",
  }),
});

export const aiGenerationBatches = pgTable("ai_generation_batches", {
  id: uuid("id").primaryKey().defaultRandom(),
  quizId: uuid("quiz_id")
    .notNull()
    .references(() => quizzes.id, { onDelete: "cascade" }),
  modelId: text("model_id").notNull(),
  promptVersion: text("prompt_version").notNull(),
  requestedCount: integer("requested_count").notNull(),
  returnedCount: integer("returned_count").notNull().default(0),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

export type MultipleChoiceOption = { id: string; text: string };
export type MultipleChoiceAnswerKey = { correctOptionId: string };
export type GeoGebraConfig = {
  appName: string;
  setupCommands: string[];
  checks: string[];
};

export const questions = pgTable("questions", {
  id: uuid("id").primaryKey().defaultRandom(),
  quizId: uuid("quiz_id")
    .notNull()
    .references(() => quizzes.id, { onDelete: "cascade" }),
  questionType: questionTypeEnum("question_type")
    .notNull()
    .default("multiple_choice"),
  promptDa: text("prompt_da").notNull(),
  difficulty: integer("difficulty").notNull().default(1),
  choices: jsonb("choices").$type<MultipleChoiceOption[]>(),
  answerKey: jsonb("answer_key").$type<MultipleChoiceAnswerKey>(),
  geogebraConfig: jsonb("geogebra_config").$type<GeoGebraConfig>(),
  isAiGenerated: boolean("is_ai_generated").notNull().default(false),
  aiGenerationBatchId: uuid("ai_generation_batch_id").references(
    () => aiGenerationBatches.id,
    { onDelete: "set null" },
  ),
  timesServed: integer("times_served").notNull().default(0),
  timesCorrect: integer("times_correct").notNull().default(0),
  status: questionStatusEnum("status").notNull().default("active"),
});

export const quizAttempts = pgTable("quiz_attempts", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  quizId: uuid("quiz_id")
    .notNull()
    .references(() => quizzes.id, { onDelete: "cascade" }),
  status: quizAttemptStatusEnum("status").notNull().default("in_progress"),
  targetQuestionCount: integer("target_question_count").notNull(),
  startedAt: timestamp("started_at", { mode: "date" }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { mode: "date" }),
});

export const quizAttemptQuestions = pgTable(
  "quiz_attempt_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    quizAttemptId: uuid("quiz_attempt_id")
      .notNull()
      .references(() => quizAttempts.id, { onDelete: "cascade" }),
    questionId: uuid("question_id")
      .notNull()
      .references(() => questions.id, { onDelete: "cascade" }),
    sequenceNumber: integer("sequence_number").notNull(),
    status: quizAttemptQuestionStatusEnum("status").notNull().default("pending"),
    userAnswer: jsonb("user_answer"),
    hintUsed: boolean("hint_used").notNull().default(false),
    answeredAt: timestamp("answered_at", { mode: "date" }),
  },
  (table) => [
    uniqueIndex("quiz_attempt_questions_attempt_question_unique").on(
      table.quizAttemptId,
      table.questionId,
    ),
    uniqueIndex("quiz_attempt_questions_pending_unique")
      .on(table.quizAttemptId)
      .where(sql`${table.status} = 'pending'`),
  ],
);
