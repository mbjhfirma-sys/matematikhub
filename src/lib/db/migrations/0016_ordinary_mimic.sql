ALTER TYPE "public"."lesson_content_block_type" ADD VALUE 'video' BEFORE 'summary';--> statement-breakpoint
ALTER TYPE "public"."lesson_content_block_type" ADD VALUE 'quiz_set' BEFORE 'summary';--> statement-breakpoint
CREATE TABLE "lesson_content_block_completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"block_id" uuid NOT NULL,
	"completed_at" timestamp DEFAULT now() NOT NULL,
	"correct_count" integer,
	"total_count" integer,
	CONSTRAINT "lesson_content_block_completions_unique" UNIQUE("user_id","block_id")
);
--> statement-breakpoint
ALTER TABLE "lesson_content_block_completions" ADD CONSTRAINT "lesson_content_block_completions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "lesson_content_block_completions" ADD CONSTRAINT "lesson_content_block_completions_block_id_lesson_content_blocks_id_fk" FOREIGN KEY ("block_id") REFERENCES "public"."lesson_content_blocks"("id") ON DELETE cascade ON UPDATE no action;