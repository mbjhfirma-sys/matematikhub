import {
  pgTable,
  uuid,
  text,
  integer,
  boolean,
  timestamp,
  unique,
} from "drizzle-orm/pg-core";
import { subjects, gradeLevels } from "./curriculum";
import { users } from "./auth";

export const topics = pgTable(
  "topics",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    subjectId: uuid("subject_id")
      .notNull()
      .references(() => subjects.id),
    gradeLevelId: uuid("grade_level_id")
      .notNull()
      .references(() => gradeLevels.id),
    slug: text("slug").notNull(),
    titleDa: text("title_da").notNull(),
    descriptionDa: text("description_da"),
    sortOrder: integer("sort_order").notNull().default(0),
    difficultyLevel: integer("difficulty_level").notNull().default(1),
  },
  (table) => [
    unique("topics_subject_grade_slug_unique").on(
      table.subjectId,
      table.gradeLevelId,
      table.slug,
    ),
  ],
);

export const lessons = pgTable("lessons", {
  id: uuid("id").primaryKey().defaultRandom(),
  topicId: uuid("topic_id")
    .notNull()
    .references(() => topics.id, { onDelete: "cascade" }),
  titleDa: text("title_da").notNull(),
  descriptionDa: text("description_da"),
  sortOrder: integer("sort_order").notNull().default(0),
  published: boolean("published").notNull().default(true),
});

export const lessonVideos = pgTable("lesson_videos", {
  id: uuid("id").primaryKey().defaultRandom(),
  lessonId: uuid("lesson_id")
    .notNull()
    .unique()
    .references(() => lessons.id, { onDelete: "cascade" }),
  videoUrl: text("video_url").notNull(),
  durationSeconds: integer("duration_seconds"),
  posterImageUrl: text("poster_image_url"),
  captionsUrl: text("captions_url"),
});

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonVideoId: uuid("lesson_video_id")
      .notNull()
      .references(() => lessonVideos.id, { onDelete: "cascade" }),
    lastPositionSeconds: integer("last_position_seconds").notNull().default(0),
    furthestPositionSeconds: integer("furthest_position_seconds")
      .notNull()
      .default(0),
    completedAt: timestamp("completed_at", { mode: "date" }),
    updatedAt: timestamp("updated_at", { mode: "date" })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique("lesson_progress_user_video_unique").on(
      table.userId,
      table.lessonVideoId,
    ),
  ],
);

export const lessonFeedback = pgTable(
  "lesson_feedback",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    lessonVideoId: uuid("lesson_video_id")
      .notNull()
      .references(() => lessonVideos.id, { onDelete: "cascade" }),
    rating: integer("rating").notNull(),
    comment: text("comment"),
    createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [
    unique("lesson_feedback_user_video_unique").on(
      table.userId,
      table.lessonVideoId,
    ),
  ],
);
