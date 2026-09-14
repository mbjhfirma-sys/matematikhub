ALTER TABLE "lessons" DROP CONSTRAINT "lessons_catalogue_code_key";--> statement-breakpoint
ALTER TABLE "curriculum_versions" DROP CONSTRAINT "curriculum_versions_label_key";--> statement-breakpoint
ALTER TABLE "skills" DROP CONSTRAINT "skills_lesson_id_key";--> statement-breakpoint
ALTER TABLE "skills" DROP CONSTRAINT "skills_code_key";--> statement-breakpoint
ALTER TABLE "source_records" DROP CONSTRAINT "source_records_code_key";--> statement-breakpoint
ALTER TABLE "hints" DROP CONSTRAINT "hints_question_tier_unique";--> statement-breakpoint
ALTER TABLE "practice_session_questions" DROP CONSTRAINT "practice_session_questions_practice_session_id_practice_session";
--> statement-breakpoint
ALTER TABLE "practice_session_questions" DROP CONSTRAINT "practice_session_questions_question_version_id_question_version";
--> statement-breakpoint
ALTER TABLE "exercise_attempt_steps" DROP CONSTRAINT "exercise_attempt_steps_practice_session_question_id_practice_se";
--> statement-breakpoint
DROP INDEX "practice_session_questions_pending_unique";--> statement-breakpoint
DROP INDEX "practice_session_questions_unique";--> statement-breakpoint
ALTER TABLE "practice_session_questions" ADD CONSTRAINT "practice_session_questions_practice_session_id_practice_sessions_id_fk" FOREIGN KEY ("practice_session_id") REFERENCES "public"."practice_sessions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "practice_session_questions" ADD CONSTRAINT "practice_session_questions_question_version_id_question_versions_id_fk" FOREIGN KEY ("question_version_id") REFERENCES "public"."question_versions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "exercise_attempt_steps" ADD CONSTRAINT "exercise_attempt_steps_practice_session_question_id_practice_session_questions_id_fk" FOREIGN KEY ("practice_session_question_id") REFERENCES "public"."practice_session_questions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "practice_session_questions_pending_unique" ON "practice_session_questions" USING btree ("practice_session_id") WHERE "practice_session_questions"."status" = 'pending';--> statement-breakpoint
CREATE UNIQUE INDEX "practice_session_questions_unique" ON "practice_session_questions" USING btree ("practice_session_id","question_version_id");--> statement-breakpoint
ALTER TABLE "verification_token" DROP CONSTRAINT "verification_token_identifier_token_pk";
--> statement-breakpoint
ALTER TABLE "verification_token" ADD CONSTRAINT "verification_token_identifier_token_pk" PRIMARY KEY("identifier","token");--> statement-breakpoint
ALTER TABLE "account" DROP CONSTRAINT "account_provider_provider_account_id_pk";
--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_provider_provider_account_id_pk" PRIMARY KEY("provider","provider_account_id");--> statement-breakpoint
ALTER TABLE "lessons" ADD CONSTRAINT "lessons_catalogue_code_unique" UNIQUE("catalogue_code");--> statement-breakpoint
ALTER TABLE "curriculum_versions" ADD CONSTRAINT "curriculum_versions_label_unique" UNIQUE("label");--> statement-breakpoint
ALTER TABLE "skills" ADD CONSTRAINT "skills_lesson_id_unique" UNIQUE("lesson_id");--> statement-breakpoint
ALTER TABLE "skills" ADD CONSTRAINT "skills_code_unique" UNIQUE("code");--> statement-breakpoint
ALTER TABLE "source_records" ADD CONSTRAINT "source_records_code_unique" UNIQUE("code");--> statement-breakpoint
ALTER TABLE "hints" ADD CONSTRAINT "hints_question_tier_unique" UNIQUE("question_version_id","tier");