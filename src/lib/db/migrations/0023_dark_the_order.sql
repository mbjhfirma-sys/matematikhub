CREATE TABLE "exercise_family_approvals" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"family_id" text NOT NULL,
	"generator_version" text NOT NULL,
	"decision" "review_decision" NOT NULL,
	"reviewer" text NOT NULL,
	"decided_at" timestamp DEFAULT now() NOT NULL,
	"notes" text
);
--> statement-breakpoint
CREATE TABLE "exercise_instances" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"lesson_id" uuid NOT NULL,
	"family_id" text NOT NULL,
	"generator_version" text NOT NULL,
	"seed" text NOT NULL,
	"params" jsonb NOT NULL,
	"prompt_da" text NOT NULL,
	"hints_da" jsonb NOT NULL,
	"explanation_da" text NOT NULL,
	"answer_key" jsonb NOT NULL,
	"stage" text NOT NULL,
	"student_state" jsonb NOT NULL,
	"hint_used" boolean DEFAULT false NOT NULL,
	"is_complete" boolean DEFAULT false NOT NULL,
	"correct_count" integer,
	"total_count" integer,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"updated_at" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "exercise_instances" ADD CONSTRAINT "exercise_instances_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_instances" ADD CONSTRAINT "exercise_instances_lesson_id_lessons_id_fk" FOREIGN KEY ("lesson_id") REFERENCES "public"."lessons"("id") ON DELETE cascade ON UPDATE no action;