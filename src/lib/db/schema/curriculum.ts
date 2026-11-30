import { pgTable, uuid, text, date, pgEnum, unique } from "drizzle-orm/pg-core";

export const programmeEnum = pgEnum("programme", ["stx", "hhx", "htx", "hf"]);
export const levelEnum = pgEnum("level", ["c", "b", "a"]);

export const curriculumVersions = pgTable("curriculum_versions", {
  id: uuid("id").primaryKey().defaultRandom(),
  label: text("label").notNull().unique(),
  effectiveFrom: date("effective_from", { mode: "date" }).notNull(),
});

export const tracks = pgTable(
  "tracks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    programme: programmeEnum("programme").notNull(),
    level: levelEnum("level").notNull(),
    curriculumVersionId: uuid("curriculum_version_id")
      .notNull()
      .references(() => curriculumVersions.id),
    displayName: text("display_name").notNull(),
    sourceUrl: text("source_url"),
    sourceSection: text("source_section"),
  },
  (table) => [
    unique("tracks_programme_level_version_unique").on(
      table.programme,
      table.level,
      table.curriculumVersionId,
    ),
  ],
);
