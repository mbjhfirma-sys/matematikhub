import {
  pgTable,
  uuid,
  text,
  integer,
  date,
  timestamp,
  jsonb,
  pgEnum,
  unique,
} from "drizzle-orm/pg-core";
import { tracks } from "./curriculum";
import { chapters } from "./chapters";

export const lessonStatusEnum = pgEnum("lesson_status", [
  "draft_requires_educator_review",
  "review",
  "published",
  "unpublished",
  // The curriculum pipeline's deterministic publish-gate rejected a
  // generated draft — distinct from the default "nothing has touched this
  // yet" state. See src/lib/curriculum-pipeline/status.ts.
  "validation_failed",
]);
export const activityKeyEnum = pgEnum("activity_key", [
  "W",
  "G",
  "D",
  "M",
  "E",
  "N",
]);
export const mappingCategoryEnum = pgEnum("mapping_category", [
  "core_area_decomposition",
  "guidance_elaboration",
  "support",
  "supplementary",
]);
export const examScopeStatusEnum = pgEnum("exam_scope_status", [
  "examinable",
  "excluded",
  "unverified",
]);
export const publicationStatusEnum = pgEnum("publication_status", [
  "draft",
  "published",
  "unpublished",
]);
export const reviewTargetTypeEnum = pgEnum("review_target_type", [
  "lesson",
  "track_lesson_mapping",
  "question_version",
]);
export const reviewDecisionEnum = pgEnum("review_decision", [
  "approved",
  "rejected",
  "needs_changes",
]);

export type ExploreGeoGebraConfig = {
  appName: string;
  setupCommands: string[];
  // Shown above the applet when a setup command includes a Slider — an
  // explicit invitation to manipulate it, not just look at it. Optional so
  // existing non-slider configs render exactly as before.
  promptDa?: string;
};

// For activityKey "E" lessons (written/oral communication practice, e.g.
// Q01/Q03) — there's no bank of interchangeable questions to draw from like
// A06's practise/demonstrate, just one composed response per student. The
// "equation" field kind reuses MathWorkspace/validateLinearEquationStep for
// objective grading of that one part; the rest is self-assessed (see
// written_practice_responses / brief §4 — self-checked work stays "supported").
// solutionX is server-only, same rule as EquationTransformAnswerKey — the
// page component strips it before this reaches the client (see
// toClientWrittenPracticeConfig in src/lib/written-practice/actions.ts).
export type WrittenPracticeField =
  | { key: string; labelDa: string; kind: "text" }
  | { key: string; labelDa: string; kind: "equation"; equationLatex: string; solutionX: number };

export type WrittenPracticeConfig = {
  promptDa: string;
  fields: WrittenPracticeField[];
  selfCheckItemsDa: string[];
};

export const lessons = pgTable("lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  catalogueCode: text("catalogue_code").notNull().unique(),
  titleDa: text("title_da").notNull(),
  objectiveDa: text("objective_da").notNull(),
  category: text("category").notNull(),
  activityKey: activityKeyEnum("activity_key").notNull(),
  status: lessonStatusEnum("status")
    .notNull()
    .default("draft_requires_educator_review"),
  // Video is optional for a long while — a null videoUrl renders the
  // "Videoforklaring kommer snart" placeholder, never a fake player.
  videoUrl: text("video_url"),
  explanationDa: text("explanation_da"),
  workedExampleDa: text("worked_example_da"),
  exploreGeogebraConfig: jsonb("explore_geogebra_config").$type<ExploreGeoGebraConfig>(),
  writtenPracticeConfig: jsonb("written_practice_config").$type<WrittenPracticeConfig>(),
  // Nullable — only a pilot subset of lessons are grouped into a chapter so
  // far; see the comment on `chapters` for why there's no backfill migration.
  chapterId: uuid("chapter_id").references(() => chapters.id, { onDelete: "set null" }),
});

export const skills = pgTable("skills", {
  id: uuid("id").primaryKey().defaultRandom(),
  lessonId: uuid("lesson_id")
    .notNull()
    .unique()
    .references(() => lessons.id, { onDelete: "cascade" }),
  code: text("code").notNull().unique(),
  descriptionDa: text("description_da").notNull(),
});

export const prerequisiteEdges = pgTable(
  "prerequisite_edges",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    skillId: uuid("skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
    prerequisiteSkillId: uuid("prerequisite_skill_id")
      .notNull()
      .references(() => skills.id, { onDelete: "cascade" }),
  },
  (table) => [
    unique("prerequisite_edges_unique").on(
      table.skillId,
      table.prerequisiteSkillId,
    ),
  ],
);

export const sourceRecords = pgTable("source_records", {
  id: uuid("id").primaryKey().defaultRandom(),
  code: text("code").notNull().unique(),
  title: text("title").notNull(),
  url: text("url").notNull(),
  sectionRef: text("section_ref"),
  checkedAt: date("checked_at", { mode: "date" }),
});

export const trackLessonMappings = pgTable(
  "track_lesson_mappings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    trackId: uuid("track_id")
      .notNull()
      .references(() => tracks.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id")
      .notNull()
      .references(() => lessons.id, { onDelete: "cascade" }),
    category: mappingCategoryEnum("category").notNull(),
    scopeNote: text("scope_note"),
    sourceRecordId: uuid("source_record_id").references(() => sourceRecords.id),
    writtenExamStatus: examScopeStatusEnum("written_exam_status")
      .notNull()
      .default("unverified"),
    oralScopeStatus: examScopeStatusEnum("oral_scope_status")
      .notNull()
      .default("unverified"),
    reviewer: text("reviewer"),
    reviewedAt: timestamp("reviewed_at", { mode: "date" }),
    publicationStatus: publicationStatusEnum("publication_status")
      .notNull()
      .default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    unique("track_lesson_mappings_unique").on(table.trackId, table.lessonId),
  ],
);

export const reviewDecisions = pgTable("review_decisions", {
  id: uuid("id").primaryKey().defaultRandom(),
  targetType: reviewTargetTypeEnum("target_type").notNull(),
  targetId: uuid("target_id").notNull(),
  decision: reviewDecisionEnum("decision").notNull(),
  reviewer: text("reviewer").notNull(),
  decidedAt: timestamp("decided_at", { mode: "date" }).notNull().defaultNow(),
  notes: text("notes"),
});
