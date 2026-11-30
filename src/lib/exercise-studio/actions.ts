"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { requireReviewer } from "@/lib/auth/reviewer";
import { resolvePreviewInstance } from "@/lib/exercise-generation/preview";
import { approveFamily, requestFamilyChanges } from "@/lib/exercise-generation/family-approval";

/**
 * Exercise Studio v2's own server actions — every export here is
 * reviewer-gated independently (never relying on the page itself being
 * gated, per the master prompt's own "server-side enforcement on every
 * protected action" instruction) and never writes to `exercise_instances`
 * or any student mastery table. Generation reuses `resolvePreviewInstance`
 * — the exact same pure generator every real lesson delivery goes through
 * — so a "typical example" shown here is not a separately-maintained mock,
 * it is one real possible student instance.
 */

export type PreviewInspection = {
  seed: string;
  promptDa: string;
  hintsDa: string[];
  explanationDa: string;
  answerKey: unknown;
  params: unknown;
};

function inspectOne(familyId: string, catalogueCode: string, seed: string): PreviewInspection {
  const { family, params } = resolvePreviewInstance({ familyId, catalogueCode, seed });
  return {
    seed,
    promptDa: family.buildPromptDa(params),
    hintsDa: family.buildHintsDa(params),
    explanationDa: family.buildExplanationDa(params),
    answerKey: family.buildAnswerKey(params),
    params,
  };
}

/** Full inspection of one specific, reproducible (familyId, catalogueCode,
 * seed) instance — the prompt, hints, worked solution and expected answer
 * all unlocked immediately, unlike the student-facing interactive widget
 * (which only reveals the worked solution after a correct answer). */
export async function previewInspectInstance(familyId: string, catalogueCode: string, seed: string): Promise<PreviewInspection> {
  await requireReviewer();
  return inspectOne(familyId, catalogueCode, seed);
}

/**
 * Generates several fresh, randomly-seeded instances at once, so a
 * reviewer can scan the family's natural range in one pass (master
 * prompt's "typical examples, different difficulty levels, boundary
 * cases, different mathematical structures where supported"). No per-
 * family notion of "boundary case" or "difficulty tier" exists in the
 * generator model today (every family draws from one flat parameter pool,
 * documented honestly rather than faked here) — this presents the family's
 * real, natural spread instead of a fabricated taxonomy of it. Bounded to
 * a small count: a manual review aid, not a bulk export.
 */
export async function previewBatch(familyId: string, catalogueCode: string, count: number): Promise<PreviewInspection[]> {
  await requireReviewer();
  const n = Math.max(1, Math.min(count, 12));
  return Array.from({ length: n }, () => inspectOne(familyId, catalogueCode, randomUUID()));
}

export async function approveExerciseFamily(familyId: string, generatorVersion: string, notes?: string): Promise<void> {
  const user = await requireReviewer();
  if (!user.email) throw new Error("Reviewer-kontoen har ingen e-mail registreret.");
  await approveFamily(familyId, generatorVersion, user.email, notes);
  revalidatePath("/admin/exercise-studio", "layout");
}

export async function requestExerciseFamilyChanges(familyId: string, generatorVersion: string, notes: string): Promise<void> {
  const user = await requireReviewer();
  if (!user.email) throw new Error("Reviewer-kontoen har ingen e-mail registreret.");
  if (!notes.trim()) throw new Error("Angiv en grund til at afvise/bede om ændringer.");
  await requestFamilyChanges(familyId, generatorVersion, user.email, notes.trim());
  revalidatePath("/admin/exercise-studio", "layout");
}
