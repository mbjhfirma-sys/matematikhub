import { sql } from "drizzle-orm";
import { pgTable, uuid, text, jsonb, timestamp, boolean, integer, uniqueIndex } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { lessons, reviewDecisionEnum } from "./lessons";
import { practiceModeEnum } from "./practice";
import { practiceRounds } from "./practice-rounds";

/**
 * Family-level review (master prompt's own explicit instruction: review and
 * approve an exercise *family* — its generation rules, constraints, learning
 * objective alignment — once, not every individual generated numerical
 * variation). Mirrors `review_decisions`'s own append-only audit pattern
 * (never updated/deleted, latest row for a given family+version wins) —
 * kept as its own table rather than reusing `review_decisions` because
 * `targetId` there is a `uuid` referencing a real row elsewhere, and a
 * family id is a stable string, not a database row.
 */
export const exerciseFamilyApprovals = pgTable("exercise_family_approvals", {
  id: uuid("id").primaryKey().defaultRandom(),
  familyId: text("family_id").notNull(),
  generatorVersion: text("generator_version").notNull(),
  decision: reviewDecisionEnum("decision").notNull(),
  reviewer: text("reviewer").notNull(),
  decidedAt: timestamp("decided_at", { mode: "date" }).notNull().defaultNow(),
  notes: text("notes"),
  /**
   * A deterministic hash of what was actually reviewed (educational-
   * quality audit: "verify that content changes trigger re-review" —
   * `generatorVersion` alone depends on a human remembering to bump it;
   * this makes a silent content change detectable even when they don't).
   * Nullable because approval rows from before this column existed have
   * no hash on file — `getFamilyApprovalStatus` treats a null hash as
   * "nothing to compare against" rather than a forced re-review.
   */
  contentHash: text("content_hash"),
  /**
   * Autonomous QA directive (§5): "distinguish automatically verified
   * content from human-reviewed content... never falsely label AI-reviewed
   * content as approved by a qualified mathematics teacher." `reviewer`
   * alone is a free-text field a human reads, not something code should
   * ever string-sniff to tell the two apart — this is the real,
   * machine-checked distinction. Defaults to "human" so every pre-existing
   * row (and every row inserted through the unchanged approveFamily/
   * requestFamilyChanges human path) keeps its true provenance without a
   * backfill.
   */
  approvalSource: text("approval_source").notNull().default("human"),
  /** Structured result of the deterministic math-verification gate
   * (§2) that ran before this decision — null for human-only rows that
   * predate this gate. Never the authority on correctness by itself; it
   * records what the deterministic checks found, for audit and for the
   * Exercise Studio dashboard (§8) to display. */
  mathVerification: jsonb("math_verification"),
  /** Structured findings from the AI educational review (§3) — null for
   * rows that never went through it (human-only approvals, or automated
   * rows that failed the math gate before AI review ever ran). */
  aiReviewFindings: jsonb("ai_review_findings"),
  /** Which model produced `aiReviewFindings`, e.g. "claude-sonnet-5-5" —
   * null when no AI review ran. Recorded per-row (not assumed from a
   * global constant) so a future model change doesn't retroactively
   * misattribute an older decision. */
  aiModel: text("ai_model"),
});

/**
 * One student's assigned, persisted, dynamically-generated exercise —
 * the shared persistence contract every exercise family's widget reads
 * and writes through, instead of each exercise kind inventing its own
 * ad hoc client-side state. Generation happens once (seed -> params are
 * fixed at insert time); everything after that — stage, partial answers,
 * hint usage — is mutated in place on the same row, so a browser refresh
 * resumes the identical instance and the student's progress on it,
 * rather than silently generating a new one.
 *
 * `studentState` is deliberately a generic jsonb blob, not a typed column
 * per field — each family's own widget owns the shape of its in-progress
 * state (e.g. triangle_task stores `{ step, calcValue, feedbackText }`);
 * the shared table only needs to persist and return it, never interpret
 * it. That is what keeps this one shared mechanism instead of a parallel
 * bespoke persistence implementation per exercise kind.
 */
export const exerciseInstances = pgTable(
  "exercise_instances",
  {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  lessonId: uuid("lesson_id")
    .notNull()
    .references(() => lessons.id, { onDelete: "cascade" }),
  familyId: text("family_id").notNull(),
  generatorVersion: text("generator_version").notNull(),
  // Which assessment flow generated this instance — reuses the same
  // "practise" | "demonstrate" distinction the older STX practice-session
  // system already made (practiceModeEnum), rather than inventing a second
  // mode vocabulary. Default "practise" keeps every existing row and call
  // site unchanged; only a caller that explicitly asks for "demonstrate"
  // gets a separate, independently-tracked instance. The server derives
  // evidence-recording behavior from THIS persisted column, never from a
  // client-supplied flag, so a request can't claim "demonstrate" to skip
  // the independent-assessment rules from the outside.
  mode: practiceModeEnum("mode").notNull().default("practise"),
  /**
   * Release-gate directive §1 — the explicit, server-controlled
   * association between this instance and the practice round it counts
   * toward, set only by a round-aware caller (never a client-supplied
   * value). Null means "not part of any round": a preview, a Demonstrate
   * instance, or practise done through a route that isn't the guided
   * round UI (e.g. the standalone /practise page) — none of those may
   * inflate a round's progress just by falling inside its time window.
   * `onDelete: "set null"` rather than cascade: a round row going away
   * must never take real student exercise evidence with it.
   */
  practiceRoundId: uuid("practice_round_id").references(() => practiceRounds.id, { onDelete: "set null" }),
  seed: text("seed").notNull(),
  params: jsonb("params").notNull().$type<unknown>(),
  promptDa: text("prompt_da").notNull(),
  hintsDa: jsonb("hints_da").notNull().$type<string[]>(),
  explanationDa: text("explanation_da").notNull(),
  // Protected — never sent to the client as-is; the server action that
  // reads this row strips it before returning, the same discipline
  // already used for the static answer-field grader (answer-kinds.ts).
  answerKey: jsonb("answer_key").notNull().$type<unknown>(),
  stage: text("stage").notNull(),
  studentState: jsonb("student_state").notNull().$type<Record<string, unknown>>(),
  hintUsed: boolean("hint_used").notNull().default(false),
  isComplete: boolean("is_complete").notNull().default(false),
  correctCount: integer("correct_count"),
  totalCount: integer("total_count"),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    // Critical integration audit section 8 — "a read-before-insert
    // concurrency risk when creating active exercise instances": two
    // concurrent requests (a double-click, two browser tabs) could both
    // see "no incomplete instance" and both insert one, leaving two
    // active instances for the same (user, lesson, mode) at once. This
    // partial unique index makes the second insert fail instead —
    // instance-store.ts's own getActiveExerciseInstance catches that
    // (.onConflictDoNothing()) and re-selects the row that actually won,
    // the identical pattern round_attempts_one_open_per_skill already
    // uses for the same race shape (see rounds.ts).
    uniqueIndex("exercise_instances_one_active_per_lesson_mode")
      .on(table.userId, table.lessonId, table.mode)
      .where(sql`${table.isComplete} = false`),
  ],
);
