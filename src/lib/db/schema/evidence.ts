import {
  pgTable,
  uuid,
  integer,
  timestamp,
  jsonb,
  boolean,
  pgEnum,
  unique,
} from "drizzle-orm/pg-core";
import { users } from "./auth";
import { skills } from "./lessons";

export const skillEvidenceStateEnum = pgEnum("skill_evidence_state", [
  "not_assessed",
  "needs_practice",
  "demonstrated_supported",
  "demonstrated_independent",
  "retained",
]);

export const skillEvidence = pgTable(
  "skill_evidence",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    state: skillEvidenceStateEnum("state").notNull().default("not_assessed"),
    independentCorrectCount: integer("independent_correct_count")
      .notNull()
      .default(0),
    // Distinct question_version ids answered independently-correct — enforces
    // "≥2 task forms," not just N repeats of the same question.
    independentFormsSeen: jsonb("independent_forms_seen")
      .$type<string[]>()
      .notNull()
      .default([]),
    lastIndependentAt: timestamp("last_independent_at", { mode: "date" }),
    retainedCheckAt: timestamp("retained_check_at", { mode: "date" }),
    hintUsedFlag: boolean("hint_used_flag").notNull().default(false),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    unique("skill_evidence_user_skill_unique").on(table.userId, table.skillId),
  ],
);
