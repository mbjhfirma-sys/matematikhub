-- Gymnasium pivot: retires the Folkeskole curriculum/quiz/mastery schema and
-- replaces it with the track/lesson/skill/practice-session/evidence model.
-- Written by hand because drizzle-kit generate's enum-rename resolver
-- requires an interactive TTY this environment doesn't have; the DDL below
-- is exactly what that diff would produce, based directly on the schema
-- files in src/lib/db/schema/. Approved as part of the gymnasium-pivot plan
-- (only seed/test data exists — no real users affected).

-- 1. Clear notes referencing about-to-be-invalid lesson ids, drop its FK so
-- lessons can be dropped and recreated cleanly.
DELETE FROM "notes";
ALTER TABLE "notes" DROP CONSTRAINT IF EXISTS "notes_lesson_id_lessons_id_fk";

-- 2. Drop retired tables (CASCADE clears dependent FKs/indexes too).
DROP TABLE IF EXISTS "quiz_attempt_questions" CASCADE;
DROP TABLE IF EXISTS "quiz_attempts" CASCADE;
DROP TABLE IF EXISTS "questions" CASCADE;
DROP TABLE IF EXISTS "ai_generation_batches" CASCADE;
DROP TABLE IF EXISTS "quizzes" CASCADE;
DROP TABLE IF EXISTS "topic_mastery" CASCADE;
DROP TABLE IF EXISTS "exam_readiness_scores" CASCADE;
DROP TABLE IF EXISTS "lesson_feedback" CASCADE;
DROP TABLE IF EXISTS "lesson_progress" CASCADE;
DROP TABLE IF EXISTS "lesson_videos" CASCADE;
DROP TABLE IF EXISTS "lessons" CASCADE;
DROP TABLE IF EXISTS "topics" CASCADE;
DROP TABLE IF EXISTS "subjects" CASCADE;
DROP TABLE IF EXISTS "grade_levels" CASCADE;
--> statement-breakpoint

-- 3. Drop retired enum types.
DROP TYPE IF EXISTS "question_type";
DROP TYPE IF EXISTS "question_status";
DROP TYPE IF EXISTS "quiz_attempt_status";
DROP TYPE IF EXISTS "quiz_attempt_question_status";
DROP TYPE IF EXISTS "grade_stage";
--> statement-breakpoint

-- 4. Drop the old grade_level_id column on "user" (its FK is already gone
-- via the grade_levels CASCADE drop above; the column itself remains until
-- explicitly dropped).
ALTER TABLE "user" DROP COLUMN IF EXISTS "grade_level_id";
--> statement-breakpoint

-- 5. New enums.
CREATE TYPE "public"."programme" AS ENUM('stx', 'hhx', 'htx');
CREATE TYPE "public"."level" AS ENUM('c', 'b', 'a');
CREATE TYPE "public"."school_year" AS ENUM('1g', '2g', '3g');
CREATE TYPE "public"."lesson_status" AS ENUM('draft_requires_educator_review', 'review', 'published', 'unpublished');
CREATE TYPE "public"."activity_key" AS ENUM('W', 'G', 'D', 'M', 'E', 'N');
CREATE TYPE "public"."mapping_category" AS ENUM('core_area_decomposition', 'guidance_elaboration', 'support', 'supplementary');
CREATE TYPE "public"."exam_scope_status" AS ENUM('examinable', 'excluded', 'unverified');
CREATE TYPE "public"."publication_status" AS ENUM('draft', 'published', 'unpublished');
CREATE TYPE "public"."review_target_type" AS ENUM('lesson', 'track_lesson_mapping', 'question_version');
CREATE TYPE "public"."review_decision" AS ENUM('approved', 'rejected', 'needs_changes');
CREATE TYPE "public"."activity_type" AS ENUM('equation_transform');
CREATE TYPE "public"."question_version_status" AS ENUM('draft', 'published', 'retired');
CREATE TYPE "public"."hint_tier" AS ENUM('concept', 'next_step', 'similar_example');
CREATE TYPE "public"."practice_mode" AS ENUM('practise', 'demonstrate');
CREATE TYPE "public"."practice_session_status" AS ENUM('in_progress', 'completed');
CREATE TYPE "public"."practice_question_status" AS ENUM('pending', 'answered_correct', 'answered_incorrect');
CREATE TYPE "public"."validation_result" AS ENUM('correct', 'valid_incomplete', 'arithmetic_slip', 'invalid_transformation', 'uncertain');
CREATE TYPE "public"."skill_evidence_state" AS ENUM('not_assessed', 'needs_practice', 'demonstrated_supported', 'demonstrated_independent', 'retained');
--> statement-breakpoint

-- 6. Curriculum: curriculum_versions, tracks.
CREATE TABLE "curriculum_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"label" text NOT NULL UNIQUE,
	"effective_from" date NOT NULL
);
--> statement-breakpoint

CREATE TABLE "tracks" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"programme" "programme" NOT NULL,
	"level" "level" NOT NULL,
	"curriculum_version_id" uuid NOT NULL,
	"display_name" text NOT NULL,
	"source_url" text,
	"source_section" text,
	CONSTRAINT "tracks_programme_level_version_unique" UNIQUE("programme","level","curriculum_version_id")
);
--> statement-breakpoint

ALTER TABLE "tracks" ADD CONSTRAINT "tracks_curriculum_version_id_curriculum_versions_id_fk" FOREIGN KEY ("curriculum_version_id") REFERENCES "public"."curriculum_versions"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint

-- 7. user: track_id + school_year.
ALTER TABLE "user" ADD COLUMN "track_id" uuid;
ALTER TABLE "user" ADD COLUMN "school_year" "school_year";
ALTER TABLE "user" ADD CONSTRAINT "user_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint

-- 8. lessons, skills, prerequisite_edges, source_records, track_lesson_mappings, review_decisions.
CREATE TABLE "lessons" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"catalogue_code" text NOT NULL UNIQUE,
	"title_da" text NOT NULL,
	"objective_da" text NOT NULL,
	"category" text NOT NULL,
	"activity_key" "activity_key" NOT NULL,
	"status" "lesson_status" DEFAULT 'draft_requires_educator_review' NOT NULL,
	"video_url" text,
	"explanation_da" text,
	"worked_example_da" text,
	"explore_geogebra_config" jsonb
);
--> statement-breakpoint

CREATE TABLE "skills" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"lesson_id" uuid NOT NULL UNIQUE,
	"code" text NOT NULL UNIQUE,
	"description_da" text NOT NULL
);
--> statement-breakpoint

ALTER TABLE "skills" ADD CONSTRAINT "skills_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

CREATE TABLE "prerequisite_edges" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"skill_id" uuid NOT NULL,
	"prerequisite_skill_id" uuid NOT NULL,
	CONSTRAINT "prerequisite_edges_unique" UNIQUE("skill_id","prerequisite_skill_id")
);
--> statement-breakpoint

ALTER TABLE "prerequisite_edges" ADD CONSTRAINT "prerequisite_edges_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "prerequisite_edges" ADD CONSTRAINT "prerequisite_edges_prerequisite_skill_id_skills_id_fk" FOREIGN KEY ("prerequisite_skill_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

CREATE TABLE "source_records" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"code" text NOT NULL UNIQUE,
	"title" text NOT NULL,
	"url" text NOT NULL,
	"section_ref" text,
	"checked_at" date
);
--> statement-breakpoint

CREATE TABLE "track_lesson_mappings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"track_id" uuid NOT NULL,
	"lesson_id" uuid NOT NULL,
	"category" "mapping_category" NOT NULL,
	"scope_note" text,
	"source_record_id" uuid,
	"written_exam_status" "exam_scope_status" DEFAULT 'unverified' NOT NULL,
	"oral_scope_status" "exam_scope_status" DEFAULT 'unverified' NOT NULL,
	"reviewer" text,
	"reviewed_at" timestamp,
	"publication_status" "publication_status" DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "track_lesson_mappings_unique" UNIQUE("track_id","lesson_id")
);
--> statement-breakpoint

ALTER TABLE "track_lesson_mappings" ADD CONSTRAINT "track_lesson_mappings_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "track_lesson_mappings" ADD CONSTRAINT "track_lesson_mappings_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "track_lesson_mappings" ADD CONSTRAINT "track_lesson_mappings_source_record_id_source_records_id_fk" FOREIGN KEY ("source_record_id") REFERENCES "public"."source_records"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint

CREATE TABLE "review_decisions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"target_type" "review_target_type" NOT NULL,
	"target_id" uuid NOT NULL,
	"decision" "review_decision" NOT NULL,
	"reviewer" text NOT NULL,
	"decided_at" timestamp DEFAULT now() NOT NULL,
	"notes" text
);
--> statement-breakpoint

-- 9. Re-link notes to the new lessons table.
ALTER TABLE "notes" ADD CONSTRAINT "notes_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

-- 10. Practice: question_versions, hints, practice_sessions, practice_session_questions, exercise_attempt_steps.
CREATE TABLE "question_versions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"skill_id" uuid NOT NULL,
	"prompt_da" text NOT NULL,
	"activity_type" "activity_type" DEFAULT 'equation_transform' NOT NULL,
	"config" jsonb NOT NULL,
	"answer_key" jsonb NOT NULL,
	"status" "question_version_status" DEFAULT 'draft' NOT NULL,
	"is_ai_generated" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint

ALTER TABLE "question_versions" ADD CONSTRAINT "question_versions_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

CREATE TABLE "hints" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"question_version_id" uuid NOT NULL,
	"tier" "hint_tier" NOT NULL,
	"content_da" text NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp,
	CONSTRAINT "hints_question_tier_unique" UNIQUE("question_version_id","tier")
);
--> statement-breakpoint

ALTER TABLE "hints" ADD CONSTRAINT "hints_question_version_id_question_versions_id_fk" FOREIGN KEY ("question_version_id") REFERENCES "public"."question_versions"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

CREATE TABLE "practice_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"skill_id" uuid NOT NULL,
	"mode" "practice_mode" NOT NULL,
	"target_correct_count" integer NOT NULL,
	"status" "practice_session_status" DEFAULT 'in_progress' NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint

ALTER TABLE "practice_sessions" ADD CONSTRAINT "practice_sessions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "practice_sessions" ADD CONSTRAINT "practice_sessions_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

CREATE TABLE "practice_session_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"practice_session_id" uuid NOT NULL,
	"question_version_id" uuid NOT NULL,
	"sequence_number" integer NOT NULL,
	"status" "practice_question_status" DEFAULT 'pending' NOT NULL,
	"hint_tier_used" integer DEFAULT 0 NOT NULL,
	"answered_at" timestamp
);
--> statement-breakpoint

ALTER TABLE "practice_session_questions" ADD CONSTRAINT "practice_session_questions_practice_session_id_practice_sessions_id_fk" FOREIGN KEY ("practice_session_id") REFERENCES "public"."practice_sessions"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "practice_session_questions" ADD CONSTRAINT "practice_session_questions_question_version_id_question_versions_id_fk" FOREIGN KEY ("question_version_id") REFERENCES "public"."question_versions"("id") ON DELETE cascade ON UPDATE no action;
CREATE UNIQUE INDEX "practice_session_questions_unique" ON "practice_session_questions" USING btree ("practice_session_id","question_version_id");
CREATE UNIQUE INDEX "practice_session_questions_pending_unique" ON "practice_session_questions" USING btree ("practice_session_id") WHERE "practice_session_questions"."status" = 'pending';
--> statement-breakpoint

CREATE TABLE "exercise_attempt_steps" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"practice_session_question_id" uuid NOT NULL,
	"step_number" integer NOT NULL,
	"content" jsonb NOT NULL,
	"validation_result" "validation_result" NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint

ALTER TABLE "exercise_attempt_steps" ADD CONSTRAINT "exercise_attempt_steps_practice_session_question_id_practice_session_questions_id_fk" FOREIGN KEY ("practice_session_question_id") REFERENCES "public"."practice_session_questions"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint

-- 11. Evidence: skill_evidence.
CREATE TABLE "skill_evidence" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"skill_id" uuid NOT NULL,
	"state" "skill_evidence_state" DEFAULT 'not_assessed' NOT NULL,
	"independent_correct_count" integer DEFAULT 0 NOT NULL,
	"independent_forms_seen" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"last_independent_at" timestamp,
	"retained_check_at" timestamp,
	"hint_used_flag" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "skill_evidence_user_skill_unique" UNIQUE("user_id","skill_id")
);
--> statement-breakpoint

ALTER TABLE "skill_evidence" ADD CONSTRAINT "skill_evidence_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;
ALTER TABLE "skill_evidence" ADD CONSTRAINT "skill_evidence_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;
