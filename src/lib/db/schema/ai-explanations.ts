import { pgTable, uuid, text, timestamp } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { practiceSessionQuestions } from "./practice";

// Every AI "explain this step" call, logged — doubles as the audit trail
// (CLAUDE.md: sensitive/AI-generated content shown to users should be
// traceable) and the daily-cap rate limit (count today's rows for a user
// before allowing another call). The classification/prompt context isn't
// duplicated here — it's derivable from practiceSessionQuestionId — only
// the model's actual response is stored, since that's the part worth
// reviewing for quality or cost.
export const aiExplanations = pgTable("ai_explanations", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: uuid("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  practiceSessionQuestionId: uuid("practice_session_question_id")
    .notNull()
    .references(() => practiceSessionQuestions.id, { onDelete: "cascade" }),
  studentLatex: text("student_latex").notNull(),
  responseText: text("response_text").notNull(),
  createdAt: timestamp("created_at", { mode: "date" }).notNull().defaultNow(),
});
