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

  // onConflictDoNothing rather than a bare insert: a concurrent first-visit
  // to this lesson (two tabs) would otherwise throw on the (userId, lessonId)
  // unique constraint instead of losing the race harmlessly.
  const [created] = await db
    .insert(notes)
    .values({ userId: user.id, lessonId, content: "" })
    .onConflictDoNothing({ target: [notes.userId, notes.lessonId] })
    .returning();

  if (created) return created;

  const [row] = await db
    .select()
    .from(notes)
    .where(and(eq(notes.userId, user.id), eq(notes.lessonId, lessonId)))
    .limit(1);
  return row!;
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
