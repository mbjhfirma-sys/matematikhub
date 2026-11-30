import {
  pgTable,
  uuid,
  text,
  integer,
  timestamp,
  jsonb,
  boolean,
  pgEnum,
  unique,
  uniqueIndex,
  type AnyPgColumn,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { skills } from "./lessons";
import { users } from "./auth";

// "equation_transform" was the single reliable subset for Phase 1.
// "error_correction" (Phase 2) reuses its exact grading contract — see
// ErrorCorrectionConfig below — it only changes what's displayed, not how
// an answer is validated. "expression_simplify" (Phase 4, skill A02) is a
// second, independent reliable subset — see validateExpressionSimplification.
// "tangent_line" (D06, Opgaveløser) reuses expression_simplify's exact
// grading contract too — the student only ever submits the right-hand side
// of "y = …", so it's graded as a simplified-expression match against the
// generator's derived slope/intercept (see TangentLineAnswerKey below).
// "modelling_task" (F06) is the first delprøve-2-style activity type —
// real-world, multi-part, data-table-driven, unlike every type above
// (all delprøve-1-style symbolic drills) — see ModellingTaskAnswerKey.
export const activityTypeEnum = pgEnum("activity_type", [
  "equation_transform",
  "error_correction",
  "expression_simplify",
  "tangent_line",
  "modelling_task",
]);
export const questionVersionStatusEnum = pgEnum("question_version_status", [
  "draft",
  "published",
  "retired",
]);
export const hintTierEnum = pgEnum("hint_tier", [
  "concept",
  "next_step",
  "similar_example",
]);
export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);
// Explore has no session/question-bank mechanics (static content + one
// GeoGebra activity, rendered directly from the lesson) so it's never a
// practice_sessions.mode value — only these two ever create a session.
export const practiceModeEnum = pgEnum("practice_mode", ["practise", "demonstrate"]);
export const practiceSessionStatusEnum = pgEnum("practice_session_status", [
  "in_progress",
  "completed",
]);
export const practiceQuestionStatusEnum = pgEnum("practice_question_status", [
  "pending",
  "answered_correct",
  "answered_incorrect",
]);
export const validationResultEnum = pgEnum("validation_result", [
  "correct",
  "valid_incomplete",
  "arithmetic_slip",
  "invalid_transformation",
  "uncertain",
]);

export type EquationTransformConfig = {
  initialEquation: string;
};
// A worked solution with exactly one deliberate wrong step, shown read-only
// above the workspace. Grading still just checks the student's corrected
// line against solutionX, so it reuses EquationTransformAnswerKey unchanged
// — which step is wrong is never sent to the client.
export type ErrorCorrectionConfig = {
  shownSolutionSteps: string[];
};
export type EquationTransformAnswerKey = {
  solutionX: number;
};
// A02-style "reduce/rearrange this expression" question. No public config
// beyond promptDa (the starting expression is written directly into the
// prompt, same as equation_transform does for its equation) — this type
// exists mainly to make "no config needed" explicit rather than reusing an
// unrelated shape.
// eslint-disable-next-line @typescript-eslint/no-empty-object-type -- intentionally empty; see comment above
export type ExpressionSimplifyConfig = {};
export type ExpressionSimplifyAnswerKey = {
  targetSimplifiedLatex: string;
};

// The real generated numbers (a, b, c, x₀) — public, not secret: the
// problem text itself shows f(x) and the point, the student is meant to
// read them directly off the card to draw their own tangent. Only the
// derived slope/intercept (the actual answer) stay server-only, in
// TangentLineAnswerKey below.
export type TangentLineConfig = {
  a: number;
  b: number;
  c: number;
  x0: number;
};
// Deliberately the same shape as ExpressionSimplifyAnswerKey — the student
// only ever submits the right-hand side of "y = …", so grading it is
// exactly the "does this simplify to the same expression" check A02 already
// does, just against the generator's derived mx + k instead of an authored
// target. Kept as a distinct name for readability at the call sites.
export type TangentLineAnswerKey = {
  targetSimplifiedLatex: string;
};

// One real-world data point as the student sees it (already rounded, the
// way actual observed data is — never the generator's exact hidden
// parameters, which only the answer key below carries).
export type ModellingDataPoint = { x: number; y: number };
export type ModellingTaskConfig = {
  scenarioDa: string;
  variableLabel: string;
  variableUnit: string;
  dataPoints: ModellingDataPoint[];
  predictionX: number;
};
// Deliberately derived from the *given, rounded* dataPoints (not the
// generator's original hidden a/b) — see generateModellingTask — so a
// student working correctly from what's actually shown always lands within
// grading tolerance, the same way a real teacher re-derives the expected
// answer from the data a real exam prints, not from an unseen "true" model.
export type ModellingTaskAnswerKey = {
  growthRatePercent: number;
  predictedValue: number;
  isGrowth: boolean;
};

// Presence of generatorConfig on a row marks it as a *template*, not a
// servable question — Demonstrate mode generates a fresh concrete instance
// from it on the fly (src/lib/practice/generate.ts) rather than serving the
// template row itself. Ranges are chosen so a solvable instance always
// exists; the generator derives b/c from a and a chosen integer solution
// rather than generating all coefficients and hoping.
export type LinearEquationGeneratorConfig = {
  kind: "linear_equation";
  aRange: [number, number];
  solutionRange: [number, number];
};
export type ExpressionSimplifyGeneratorConfig = {
  kind: "expression_simplify";
  // outer(x + inner) +/- extra*x — mirrors A02's own hand-authored questions.
  outerRange: [number, number];
  innerRange: [number, number];
  extraRange: [number, number];
};
// f(x) = ax² + bx + c, tangent requested at x₀. aRange excludes 0 (the
// generator also rejects a=0 defensively) so the curve is always a genuine
// parabola, never degenerating to a line.
export type TangentLineGeneratorConfig = {
  kind: "tangent_line";
  aRange: [number, number];
  bRange: [number, number];
  cRange: [number, number];
  x0Range: [number, number];
};
// Growth RATE (percent), not the raw factor — matches how a student picks
// a scenario's number in practice (Danish "vækstrate" convention, same as
// A04/A05/F06's own authored material). periodRange is how many steps
// ahead the second (rounded) data point sits; predictionAheadRange is how
// much further still the prediction question asks for.
export type ModellingTaskGeneratorConfig = {
  kind: "modelling_task";
  ratePercentRange: [number, number];
  startValueRange: [number, number];
  periodRange: [number, number];
  predictionAheadRange: [number, number];
};
export type GeneratorConfig =
  | LinearEquationGeneratorConfig
  | ExpressionSimplifyGeneratorConfig
  | TangentLineGeneratorConfig
  | ModellingTaskGeneratorConfig;

export const questionVersions = pgTable("question_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  skillId: uuid("skill_id")
    .notNull()
    .references(() => skills.id, { onDelete: "cascade" }),
  promptDa: text("prompt_da").notNull(),
  activityType: activityTypeEnum("activity_type")
    .notNull()
    .default("equation_transform"),
  config: jsonb("config")
    .$type<
      | EquationTransformConfig
      | ErrorCorrectionConfig
      | ExpressionSimplifyConfig
      | TangentLineConfig
      | ModellingTaskConfig
    >()
    .notNull(),
  answerKey: jsonb("answer_key")
    .$type<
      | EquationTransformAnswerKey
      | ExpressionSimplifyAnswerKey
      | TangentLineAnswerKey
      | ModellingTaskAnswerKey
    >()
    .notNull(),
  status: questionVersionStatusEnum("status").notNull().default("draft"),
  isAiGenerated: boolean("is_ai_generated").notNull().default(false),
  // Both nullable/false by default — existing generator-backed rows (which
  // accumulate unbounded "published" instances over time, e.g. every
  // modelling_task/tangent_line practice attempt) are never counted or
  // constrained by the round-bank's 100-cap trigger unless explicitly opted
  // in. Only a finite, hand-authored round-bank skill sets this true.
  difficulty: difficultyEnum("difficulty"),
  includeInRoundBank: boolean("include_in_round_bank").notNull().default(false),
  generatorConfig: jsonb("generator_config").$type<GeneratorConfig>(),
  generatedFromTemplateId: uuid("generated_from_template_id").references(
    (): AnyPgColumn => questionVersions.id,
    { onDelete: "set null" },
  ),
});

export const hints = pgTable(
  "hints",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    questionVersionId: uuid("question_version_id")
      .notNull()
      .references(() => questionVersions.id, { onDelete: "cascade" }),
    tier: hintTierEnum("tier").notNull(),
    contentDa: text("content_da").notNull(),
    reviewedBy: text("reviewed_by"),
    reviewedAt: timestamp("reviewed_at", { mode: "date" }),
  },
  (table) => [
    unique("hints_question_tier_unique").on(table.questionVersionId, table.tier),
  ],
);

export const practiceSessions = pgTable("practice_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  skillId: uuid("skill_id")
    .notNull()
    .references(() => skills.id, { onDelete: "cascade" }),
  mode: practiceModeEnum("mode").notNull(),
  targetCorrectCount: integer("target_correct_count").notNull(),
  status: practiceSessionStatusEnum("status").notNull().default("in_progress"),
  startedAt: timestamp("started_at", { mode: "date" }).notNull().defaultNow(),
  completedAt: timestamp("completed_at", { mode: "date" }),
});

export const practiceSessionQuestions = pgTable(
  "practice_session_questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    practiceSessionId: uuid("practice_session_id")
      .notNull()
      .references(() => practiceSessions.id, { onDelete: "cascade" }),
    questionVersionId: uuid("question_version_id")
      .notNull()
      .references(() => questionVersions.id, { onDelete: "cascade" }),
    sequenceNumber: integer("sequence_number").notNull(),
    status: practiceQuestionStatusEnum("status").notNull().default("pending"),
    // 0 = no hint used, 1-3 = highest tier revealed for this question.
    hintTierUsed: integer("hint_tier_used").notNull().default(0),
    answeredAt: timestamp("answered_at", { mode: "date" }),
  },
  (table) => [
    uniqueIndex("practice_session_questions_unique").on(
      table.practiceSessionId,
      table.questionVersionId,
    ),
    uniqueIndex("practice_session_questions_pending_unique")
      .on(table.practiceSessionId)
      .where(sql`${table.status} = 'pending'`),
  ],
);

export const exerciseAttemptSteps = pgTable("exercise_attempt_steps", {
  id: uuid("id").primaryKey().defaultRandom(),
  practiceSessionQuestionId: uuid("practice_session_question_id")
    .notNull()
    .references(() => practiceSessionQuestions.id, { onDelete: "cascade" }),
  stepNumber: integer("step_number").notNull(),
  content: jsonb("content").$type<{ latex: string }>().notNull(),
  validationResult: validationResultEnum("validation_result").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});

// One row per correctly solved question, app-wide (every activity type) —
// not a cached running total, so it stays trivially consistent with
// finalizeAndAdvance's write and is simply summed on read. The unique
// constraint on practiceSessionQuestionId alone (that id already belongs to
// exactly one user) is what makes awarding idempotent against the same
// double-submit race finalizeAndAdvance already guards for evidence/streak.
export const xpEvents = pgTable(
  "xp_events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    practiceSessionQuestionId: uuid("practice_session_question_id")
      .notNull()
      .references(() => practiceSessionQuestions.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [unique("xp_events_practice_session_question_unique").on(table.practiceSessionQuestionId)],
);

// Free-text tutor Q&A, separate from ai_explanations (ai-explain.ts) — that
// table explains one already-classified wrong step; this is a general
// "how do I..." conversation turn. Not persisted across page loads (no
// conversation id) — each row is one independent request/response pair,
// same single-shot spirit as explainStep, just free-text instead of a step.
export const aiTutorMessages = pgTable("ai_tutor_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  practiceSessionQuestionId: uuid("practice_session_question_id")
    .notNull()
    .references(() => practiceSessionQuestions.id, { onDelete: "cascade" }),
  studentMessage: text("student_message").notNull(),
  responseText: text("response_text").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});
