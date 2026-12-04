import { pgTable, uuid, text, integer, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { exerciseInstances } from "./exercise-generation";

/**
 * One occurrence of the FREE, deterministic misconception ladder
 * actually being shown to a student (`classifyMisconception` in
 * `src/lib/exercise-generation/misconception.ts`, reached once
 * `wrongAttempts >= 2` on a real, non-preview instance) — the
 * overwhelming majority of real misconception moments, since most
 * families have no paid AI-remediation call at all. `exerciseRemediations`
 * only logs the rare, separately-rate-limited AI-escalation path, so it
 * cannot answer "what does this student actually keep getting wrong" on
 * its own. This table is the "Mine fejl" feature's read model; nothing
 * writes it except the same call sites that already compute the label
 * for the live response — no new generation, grading or AI cost.
 *
 * `misconceptionLabel`/`misconceptionConfidence` are copied at write time
 * (not re-derived later) for the same reason `exerciseRemediations` does
 * it: a family's hook can change wording over time, and a row should keep
 * what the student was actually shown.
 */
export const misconceptionOccurrences = pgTable("misconception_occurrences", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  exerciseInstanceId: uuid("exercise_instance_id")
    .notNull()
    .references(() => exerciseInstances.id, { onDelete: "cascade" }),
  misconceptionLabel: text("misconception_label").notNull(),
  misconceptionConfidence: text("misconception_confidence").notNull(),
  attemptNumber: integer("attempt_number").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});
