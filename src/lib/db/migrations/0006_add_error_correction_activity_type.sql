-- Additive only: new activity_type value for Phase 2's error-correction
-- question type. Hand-written the same way as 0005 — drizzle-kit's enum
-- resolver needs an interactive TTY even for a pure append, unavailable here.
ALTER TYPE "public"."activity_type" ADD VALUE 'error_correction';
