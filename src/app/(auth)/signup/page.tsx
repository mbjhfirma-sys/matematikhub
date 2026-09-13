import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { gradeLevels } from "@/lib/db/schema";
import { SignUpForm } from "./SignUpForm";

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ grade?: string }>;
}) {
  const { grade } = await searchParams;

  let gradeDisplayName: string | null = null;
  if (grade) {
    const [row] = await db
      .select({ displayNameDa: gradeLevels.displayNameDa })
      .from(gradeLevels)
      .where(eq(gradeLevels.key, grade))
      .limit(1);
    gradeDisplayName = row?.displayNameDa ?? null;
  }

  return <SignUpForm gradeKey={grade ?? null} gradeDisplayName={gradeDisplayName} />;
}
