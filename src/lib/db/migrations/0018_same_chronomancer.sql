CREATE TYPE "public"."difficulty" AS ENUM('easy', 'medium', 'hard');--> statement-breakpoint
CREATE TYPE "public"."round_attempt_status" AS ENUM('open', 'submitted');--> statement-breakpoint
CREATE TABLE "question_exposures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"question_version_id" uuid NOT NULL,
	"first_seen_at" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "question_exposures_unique" UNIQUE("user_id","question_version_id")
);
--> statement-breakpoint
CREATE TABLE "round_attempt_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"round_attempt_id" uuid NOT NULL,
	"question_version_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"response_latex" text,
	"is_correct" boolean,
	"hint_tier_used" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "round_attempt_items_attempt_question_unique" UNIQUE("round_attempt_id","question_version_id"),
	CONSTRAINT "round_attempt_items_attempt_position_unique" UNIQUE("round_attempt_id","position")
);
--> statement-breakpoint
CREATE TABLE "round_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"skill_id" uuid NOT NULL,
	"status" "round_attempt_status" DEFAULT 'open' NOT NULL,
	"created_at" timestamp DEFAULT now() NOT NULL,
	"submitted_at" timestamp
);
--> statement-breakpoint
ALTER TABLE "question_versions" ADD COLUMN "difficulty" "difficulty";--> statement-breakpoint
ALTER TABLE "question_versions" ADD COLUMN "include_in_round_bank" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "question_exposures" ADD CONSTRAINT "question_exposures_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "question_exposures" ADD CONSTRAINT "question_exposures_question_version_id_question_versions_id_fk" FOREIGN KEY ("question_version_id") REFERENCES "public"."question_versions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round_attempt_items" ADD CONSTRAINT "round_attempt_items_round_attempt_id_round_attempts_id_fk" FOREIGN KEY ("round_attempt_id") REFERENCES "public"."round_attempts"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round_attempt_items" ADD CONSTRAINT "round_attempt_items_question_version_id_question_versions_id_fk" FOREIGN KEY ("question_version_id") REFERENCES "public"."question_versions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round_attempts" ADD CONSTRAINT "round_attempts_user_id_user_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."user"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "round_attempts" ADD CONSTRAINT "round_attempts_skill_id_skills_id_fk" FOREIGN KEY ("skill_id") REFERENCES "public"."skills"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "round_attempts_one_open_per_skill" ON "round_attempts" USING btree ("user_id","skill_id") WHERE "round_attempts"."status" = 'open';--> statement-breakpoint
-- Hand-authored (not drizzle-kit generated): enforces "max 100 active
-- round-bank questions per skill" at the database level, race-safe under
-- concurrent writers, independent of whether the calling driver supports
-- multi-statement transactions (this project's neon-http driver does not —
-- confirmed directly: `db.transaction()` throws "No transactions support in
-- neon-http driver"). The advisory lock serializes concurrent
-- inserts/updates targeting the SAME skill without blocking other skills.
-- Only engages for rows actually opted into the round bank, so it never
-- touches the existing generator-backed question_versions rows (tangent_line
-- /modelling_task), which already accumulate unbounded published instances
-- by design.
CREATE OR REPLACE FUNCTION enforce_round_bank_cap() RETURNS TRIGGER AS $$
DECLARE
  active_count integer;
BEGIN
  IF NEW.include_in_round_bank = true AND NEW.status = 'published' THEN
    PERFORM pg_advisory_xact_lock(hashtext(NEW.skill_id::text));
    SELECT count(*) INTO active_count
    FROM question_versions
    WHERE skill_id = NEW.skill_id
      AND include_in_round_bank = true
      AND status = 'published'
      AND id <> NEW.id;
    IF active_count >= 100 THEN
      RAISE EXCEPTION 'Round bank cap of 100 active questions reached for skill %', NEW.skill_id;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
DROP TRIGGER IF EXISTS question_versions_round_bank_cap ON "question_versions";
--> statement-breakpoint
CREATE TRIGGER question_versions_round_bank_cap
BEFORE INSERT OR UPDATE ON "question_versions"
FOR EACH ROW
EXECUTE FUNCTION enforce_round_bank_cap();