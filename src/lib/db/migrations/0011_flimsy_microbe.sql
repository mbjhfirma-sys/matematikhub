ALTER TYPE "public"."activity_type" ADD VALUE 'tangent_line';--> statement-breakpoint
CREATE TABLE "ai_tutor_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"practice_session_question_id" uuid NOT NULL,
	"student_message" text NOT NULL,
	"response_text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "xp_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"practice_session_question_id" uuid NOT NULL,
	"amount" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "xp_events_practice_session_question_unique" UNIQUE("practice_session_question_id")
);
--> statement-breakpoint
ALTER TABLE "ai_tutor_messages" ADD CONSTRAINT "ai_tutor_messages_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ai_tutor_messages" ADD CONSTRAINT "ai_tutor_messages_practice_session_question_id_practice_session_questions_id_fk" FOREIGN KEY ("practice_session_question_id") REFERENCES "public"."practice_session_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "xp_events" ADD CONSTRAINT "xp_events_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "xp_events" ADD CONSTRAINT "xp_events_practice_session_question_id_practice_session_questions_id_fk" FOREIGN KEY ("practice_session_question_id") REFERENCES "public"."practice_session_questions"("id") ON DELETE cascade ON UPDATE no action;