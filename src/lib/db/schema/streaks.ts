import { pgTable, uuid, integer, date, timestamp, unique } from "drizzle-orm/pg-core";
import { users } from "./auth";

// One row per user — a streak is account-wide (any Practise/Demonstrate
// activity counts), not per-skill. "Showing up" is the bar, not being
// right, matching the graceful-streak pattern from the interactivity
// research (Duolingo/Brilliant/Khan): every surviving version has a grace
// mechanism (freezesAvailable here), the punishing all-or-nothing versions
// are the most-criticized feature in their own products.
export const practiceStreaks = pgTable(
  "practice_streaks",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    currentStreak: integer("current_streak").notNull().default(0),
    longestStreak: integer("longest_streak").notNull().default(0),
    // Earned (one per 5-day streak, cap 2), never purchased — see
    // src/lib/streaks/recompute.ts for the exact tunable rule.
    freezesAvailable: integer("freezes_available").notNull().default(0),
    lastActiveDate: date("last_active_date", { mode: "date" }),
    updatedAt: timestamp("updated_at", { mode: "date" }).notNull().defaultNow(),
  },
  (table) => [unique("practice_streaks_user_unique").on(table.userId)],
);
