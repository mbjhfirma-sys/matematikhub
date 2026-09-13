ALTER TYPE "public"."question_type" ADD VALUE 'geogebra';--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "choices" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ALTER COLUMN "answer_key" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "questions" ADD COLUMN "geogebra_config" jsonb;