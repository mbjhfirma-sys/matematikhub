ALTER TABLE "exercise_family_approvals" ADD COLUMN "approval_source" text DEFAULT 'human' NOT NULL;--> statement-breakpoint
ALTER TABLE "exercise_family_approvals" ADD COLUMN "math_verification" jsonb;--> statement-breakpoint
ALTER TABLE "exercise_family_approvals" ADD COLUMN "ai_review_findings" jsonb;--> statement-breakpoint
ALTER TABLE "exercise_family_approvals" ADD COLUMN "ai_model" text;