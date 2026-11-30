CREATE TYPE "public"."lesson_content_block_type" AS ENUM('text_explanation', 'definition', 'worked_example', 'interactive_explore', 'knowledge_check', 'summary');--> statement-breakpoint
CREATE TABLE "lesson_content_blocks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lesson_id" uuid NOT NULL,
	"block_type" "lesson_content_block_type" NOT NULL,
	"title_da" text,
	"content" jsonb NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"publication_status" "publication_status" DEFAULT 'draft' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "lesson_content_blocks" ADD CONSTRAINT "lesson_content_blocks_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;