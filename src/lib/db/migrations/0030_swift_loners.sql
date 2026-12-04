CREATE TABLE "misconception_occurrences" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"exercise_instance_id" uuid NOT NULL,
	"misconception_label" text NOT NULL,
	"misconception_confidence" text NOT NULL,
	"attempt_number" integer NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "misconception_occurrences" ADD CONSTRAINT "misconception_occurrences_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "misconception_occurrences" ADD CONSTRAINT "misconception_occurrences_exercise_instance_id_exercise_instances_id_fk" FOREIGN KEY ("exercise_instance_id") REFERENCES "public"."exercise_instances"("id") ON DELETE cascade ON UPDATE no action;