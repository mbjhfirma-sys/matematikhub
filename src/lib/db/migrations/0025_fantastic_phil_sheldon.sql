CREATE TABLE "exercise_remediations" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"exercise_instance_id" uuid NOT NULL,
	"student_submission" text NOT NULL,
	"misconception_label" text NOT NULL,
	"misconception_confidence" text NOT NULL,
	"response_text" text NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "exercise_remediations" ADD CONSTRAINT "exercise_remediations_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_remediations" ADD CONSTRAINT "exercise_remediations_exercise_instance_id_exercise_instances_id_fk" FOREIGN KEY ("exercise_instance_id") REFERENCES "public"."exercise_instances"("id") ON DELETE cascade ON UPDATE no action;