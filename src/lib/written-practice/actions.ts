"use server";

import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  writtenPracticeResponses,
  skills,
  lessons,
  type WrittenPracticeContent,
  type WrittenPracticeField,
} from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { recordPractiseResult } from "@/lib/evidence/recompute";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";

export async function checkWrittenEquation(input: { skillId: string; fieldKey: string; latex: string }) {
  await requireUser();

  const [skill] = await db.select().from(skills).where(eq(skills.id, input.skillId)).limit(1);
  if (!skill) throw new Error("Emnet blev ikke fundet.");
  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, skill.lessonId)).limit(1);
  const field = lesson?.writtenPracticeConfig?.fields.find(
    (f): f is Extract<WrittenPracticeField, { kind: "equation" }> =>
      f.kind === "equation" && f.key === input.fieldKey,
  );
  if (!field) throw new Error("Feltet blev ikke fundet.");

  const { result, detailDa } = validateLinearEquationStep({
    studentStepLatex: input.latex,
    correctSolutionX: field.solutionX,
  });
  return { validationResult: result, detailDa };
}

export async function getOrCreateResponse(skillId: string) {
  const user = await requireUser();

  const [existing] = await db
    .select()
    .from(writtenPracticeResponses)
    .where(and(eq(writtenPracticeResponses.userId, user.id), eq(writtenPracticeResponses.skillId, skillId)))
    .limit(1);
  if (existing) return existing;

  const [created] = await db
    .insert(writtenPracticeResponses)
    .values({ userId: user.id, skillId, content: {}, selfCheckedItems: [] })
    .returning();
  return created;
}

/**
 * Autosaves the response. Once every configured field has content, this
 * counts as "supported" evidence (brief §4 — a self-composed, self-checked
 * answer is never "independent") via the existing recordPractiseResult,
 * unchanged from how a hinted Practise answer is recorded.
 */
export async function saveResponse(skillId: string, content: WrittenPracticeContent) {
  const user = await requireUser();

  await db
    .insert(writtenPracticeResponses)
    .values({ userId: user.id, skillId, content })
    .onConflictDoUpdate({
      target: [writtenPracticeResponses.userId, writtenPracticeResponses.skillId],
      set: { content, updatedAt: new Date() },
    });

  const [skill] = await db.select().from(skills).where(eq(skills.id, skillId)).limit(1);
  if (!skill) return { ok: true };
  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, skill.lessonId)).limit(1);
  const requiredFields = lesson?.writtenPracticeConfig?.fields ?? [];
  const allFilled =
    requiredFields.length > 0 &&
    requiredFields.every((f) => (content[f.key] ?? "").trim().length > 0);

  if (allFilled) {
    await recordPractiseResult(user.id, skillId, false);
  }

  return { ok: true };
}

export async function toggleSelfCheckItem(skillId: string, itemDa: string, checked: boolean) {
  const user = await requireUser();

  const [existing] = await db
    .select()
    .from(writtenPracticeResponses)
    .where(and(eq(writtenPracticeResponses.userId, user.id), eq(writtenPracticeResponses.skillId, skillId)))
    .limit(1);
  const current = existing?.selfCheckedItems ?? [];
  const next = checked ? Array.from(new Set([...current, itemDa])) : current.filter((i) => i !== itemDa);

  await db
    .insert(writtenPracticeResponses)
    .values({ userId: user.id, skillId, content: {}, selfCheckedItems: next })
    .onConflictDoUpdate({
      target: [writtenPracticeResponses.userId, writtenPracticeResponses.skillId],
      set: { selfCheckedItems: next, updatedAt: new Date() },
    });

  return { ok: true };
}
