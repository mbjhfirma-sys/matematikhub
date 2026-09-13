"use server";

import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { notes } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";

export async function getOrCreateNote(lessonId: string) {
  const user = await requireUser();

  const [existing] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.userId, user.id), eq(notes.lessonId, lessonId)))
    .limit(1);

  if (existing) return existing;

  const [created] = await db
    .insert(notes)
    .values({ userId: user.id, lessonId, content: "" })
    .returning();

  return created;
}

export async function saveNote(lessonId: string, content: string) {
  const user = await requireUser();

  await db
    .insert(notes)
    .values({ userId: user.id, lessonId, content })
    .onConflictDoUpdate({
      target: [notes.userId, notes.lessonId],
      set: { content, updatedAt: new Date() },
    });

  return { ok: true };
}
