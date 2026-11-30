CREATE TYPE "public"."self_grade" AS ENUM('12', '7', '02');--> statement-breakpoint
CREATE TABLE "oral_exam_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"question_id" uuid NOT NULL,
	"self_dybde" "self_grade",
	"self_sprog" "self_grade",
	"self_bredde" "self_grade",
	"started_at" timestamp DEFAULT now() NOT NULL,
	"completed_at" timestamp
);
--> statement-breakpoint
CREATE TABLE "oral_exam_questions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"track_id" uuid NOT NULL,
	"category" text NOT NULL,
	"overskrift_da" text NOT NULL,
	"underpunkter_da" jsonb NOT NULL,
	"from_supplerende_stof" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
ALTER TABLE "oral_exam_attempts" ADD CONSTRAINT "oral_exam_attempts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "oral_exam_attempts" ADD CONSTRAINT "oral_exam_attempts_question_id_oral_exam_questions_id_fk" FOREIGN KEY ("question_id") REFERENCES "public"."oral_exam_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "oral_exam_questions" ADD CONSTRAINT "oral_exam_questions_track_id_tracks_id_fk" FOREIGN KEY ("track_id") REFERENCES "public"."tracks"("id") ON DELETE cascade ON UPDATE no action;