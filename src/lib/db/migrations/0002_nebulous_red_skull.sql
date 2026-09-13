CREATE TYPE "public"."question_status" AS ENUM('active', 'retired');--> statement-breakpoint
CREATE TABLE "ai_generation_batches" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quiz_id" uuid NOT NULL,
	"model_id" text NOT NULL,
	"prompt_version" text NOT NULL,
	"requested_count" integer NOT NULL,
	"returned_count" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "is_ai_generated" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "ai_generation_batch_id" uuid;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "times_served" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "times_correct" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "status" "question_status" DEFAULT 'active' NOT NULL;--> statement-breakpoint
ALTER TABLE "quizzes" ADD COLUMN "generation_in_progress_at" timestamp;--> statement-breakpoint
ALTER TABLE "ai_generation_batches" ADD CONSTRAINT "ai_generation_batches_quiz_id_quizzes_id_fk" FOREIGN KEY ("quiz_id") REFERENCES "public"."quizzes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "questions" ADD CONSTRAINT "questions_ai_generation_batch_id_ai_generation_batches_id_fk" FOREIGN KEY ("ai_generation_batch_id") REFERENCES "public"."ai_generation_batches"("id") ON DELETE set null ON UPDATE no action;