import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrStartRound } from "@/lib/rounds/service";
import { RoundRunner } from "@/components/rounds/RoundRunnerDynamic";

export default async function RoundPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const user = await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) notFound();

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  if (!skill) notFound();

  const initialRound = await getOrStartRound(user.id, skill.id);

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href={`/lessons/${lesson.id}`} className="hover:text-neutral-600 dark:hover:text-neutral-300">
            {lesson.titleDa}
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Runde</span>
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-neutral-900 dark:text-white">
          Runde: {lesson.titleDa}
        </h1>
      </div>

      <RoundRunner skillId={skill.id} initialRound={initialRound} />
    </div>
  );
}
