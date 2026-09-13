import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import { users, gradeLevels } from "@/lib/db/schema";

const signupSchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
  gradeKey: z.string().trim().max(20).optional(),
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

  const { name, email, password, gradeKey } = parsed.data;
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

  let gradeLevelId: string | null = null;
  if (gradeKey) {
    const [grade] = await db
      .select({ id: gradeLevels.id })
      .from(gradeLevels)
      .where(eq(gradeLevels.key, gradeKey))
      .limit(1);
    gradeLevelId = grade?.id ?? null;
  }

  const passwordHash = await bcrypt.hash(password, 12);

  await db.insert(users).values({
    name,
    email: normalizedEmail,
    passwordHash,
    gradeLevelId,
  });

  return NextResponse.json({ ok: true });
}
