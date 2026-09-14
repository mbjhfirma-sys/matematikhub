"use server";

import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { users, tracks } from "@/lib/db/schema";
import { requireUser } from "./session";

export async function updateProfile(input: { trackId: string; schoolYear?: "1g" | "2g" | "3g" }) {
  const user = await requireUser();

  const [track] = await db.select({ id: tracks.id }).from(tracks).where(eq(tracks.id, input.trackId)).limit(1);
  if (!track) {
    throw new Error("Ukendt spor.");
  }

  await db
    .update(users)
    .set({ trackId: track.id, schoolYear: input.schoolYear ?? null })
    .where(eq(users.id, user.id));

  return { ok: true };
}
