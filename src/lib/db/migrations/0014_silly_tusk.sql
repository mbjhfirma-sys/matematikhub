CREATE TYPE "public"."mock_exam_status" AS ENUM('in_progress', 'completed');--> statement-breakpoint
CREATE TABLE "mock_exam_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"mock_exam_session_id" uuid NOT NULL,
	"question_version_id" uuid NOT NULL,
	"sequence_number" integer NOT NULL,
	"is_correct" boolean,
	"answered_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "mock_exam_sessions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"track_id" uuid NOT NULL,
	"status" "mock_exam_status" DEFAULT 'in_progress' NOT NULL,
	"duration_minutes" integer NOT NULL,
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "mock_exam_questions" ADD CONSTRAINT "mock_exam_questions_mock_exam_session_id_mock_exam_sessions_id_fk" FOREIGN KEY ("mock_exam_session_id") REFERENCES "public"."mock_exam_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_exam_questions" ADD CONSTRAINT "mock_exam_questions_question_version_id_question_versions_id_fk" FOREIGN KEY ("question_version_id") REFERENCES "public"."question_versions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_exam_sessions" ADD CONSTRAINT "mock_exam_sessions_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mock_exam_sessions" ADD CONSTRAINT "mock_exam_sessions_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE cascade ON UPDATE no action;