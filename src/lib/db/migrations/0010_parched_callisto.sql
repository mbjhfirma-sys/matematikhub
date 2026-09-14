CREATE TABLE "practice_streaks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"current_streak" integer DEFAULT 0 NOT NULL,
	"longest_streak" integer DEFAULT 0 NOT NULL,
	"freezes_available" integer DEFAULT 0 NOT NULL,
	"last_active_date" date,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "practice_streaks_user_unique" UNIQUE("user_id")
);
--> statement-breakpoint
CREATE TABLE "ai_explanations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"practice_session_question_id" uuid NOT NULL,
	"student_latex" text NOT NULL,
	"response_text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "question_versions" ADD COLUMN "generator_config" jsonb;--> statement-breakpoint
ALTER TABLE "question_versions" ADD COLUMN "generated_from_template_id" uuid;--> statement-breakpoint
ALTER TABLE "practice_streaks" ADD CONSTRAINT "practice_streaks_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_explanations" ADD CONSTRAINT "ai_explanations_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_explanations" ADD CONSTRAINT "ai_explanations_practice_session_question_id_practice_session_questions_id_fk" FOREIGN KEY ("practice_session_question_id") REFERENCES "public"."practice_session_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_versions" ADD CONSTRAINT "question_versions_generated_from_template_id_question_versions_id_fk" FOREIGN KEY ("generated_from_template_id") REFERENCES "public"."question_versions"("id") ON DELETE set null ON UPDATE no action;