-- Additive only: a nullable jsonb config column on lessons, and a new table
-- for composed written/oral-practice responses (Phase 3). Hand-written the
-- same way as 0005/0006 — drizzle-kit's resolver needs an interactive TTY,
-- unavailable here, and is further confused by 0005/0006 having no snapshot
-- (a known, already-documented limitation of that fallback).

ALTER TABLE "lessons" ADD COLUMN "written_practice_config" jsonb;
--> statement-breakpoint

CREATE TABLE "written_practice_responses" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"skill_id" uuid NOT NULL,
	"content" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"self_checked_items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "written_practice_responses_user_skill_unique" UNIQUE("user_id","skill_id")
);
--> statement-breakpoint

ALTER TABLE "written_practice_responses" ADD CONSTRAINT "written_practice_responses_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "written_practice_responses" ADD CONSTRAINT "written_practice_responses_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
