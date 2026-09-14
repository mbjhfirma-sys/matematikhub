import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { users, tracks } from "@/lib/db/schema";

const signupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
  trackId: z.string().uuid(),
  schoolYear: z.enum(["1g", "2g", "3g"]).optional(),
});

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Udfyld navn, e-mail og en adgangskode på mindst 8 tegn." },
      { status: 400 },
    );
  }

  const { name, email, password, trackId, schoolYear } = parsed.data;
  const normalizedEmail = email.toLowerCase();

  const [existing] = await db
    .select({ id: users.id })
    .from(users)
    .where(eq(users.email, normalizedEmail))
    .limit(1);

  if (existing) {
    return NextResponse.json(
      { ok: false, error: "Der findes allerede en konto med denne e-mail." },
      { status: 409 },
    );
  }

  const [track] = await db.select({ id: tracks.id }).from(tracks).where(eq(tracks.id, trackId)).limit(1);
  if (!track) {
    return NextResponse.json({ ok: false, error: "Ukendt spor. Vælg venligst dit spor igen." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db.insert(users).values({
    name,
    email: normalizedEmail,
    passwordHash,
    trackId: track.id,
    schoolYear: schoolYear ?? null,
  });

  return NextResponse.json({ ok: true });
}
