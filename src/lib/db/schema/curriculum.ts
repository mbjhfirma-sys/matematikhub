import { pgTable, uuid, text, integer, pgEnum } from "drizzle-orm/pg-core";

export const gradeStageEnum = pgEnum("grade_stage", ["folkeskole", "gymnasium"]);

export const gradeLevels = pgTable("grade_levels", {
  id: uuid("id").primaryKey().defaultRandom(),
  key: text("key").notNull().unique(),
  stage: gradeStageEnum("stage").notNull(),
  displayNameDa: text("display_name_da").notNull(),
  sortOrder: integer("sort_order").notNull(),
});

export const subjects = pgTable("subjects", {
  id: uuid("id").primaryKey().defaultRandom(),
  slug: text("slug").notNull().unique(),
  displayNameDa: text("display_name_da").notNull(),
});
