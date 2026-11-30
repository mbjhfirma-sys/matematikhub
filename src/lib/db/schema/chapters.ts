import { pgTable, uuid, text, integer } from "drizzle-orm/pg-core";

// Chapters group lessons within a `category` (lessons.category already plays
// the "Subject" role — it has an icon, description and ordering on the
// Courses page, so there's no separate `subjects` table). A lesson with no
// chapterId just keeps appearing in Courses' existing flat per-category grid
// — chapters are an additive, opt-in grouping, not a required migration.
export const chapters = pgTable("chapters", {
  id: uuid("id").primaryKey().defaultRandom(),
  category: text("category").notNull(),
  titleDa: text("title_da").notNull(),
  descriptionDa: text("description_da"),
  sortOrder: integer("sort_order").notNull().default(0),
});
