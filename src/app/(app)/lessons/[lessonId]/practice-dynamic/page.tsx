import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema/lessons";
import { requireUser } from "@/lib/auth/session";
import { DYNAMIC_LESSON_WIDGETS } from "@/components/lessons/dynamic-lesson-widgets";
import { Card } from "@/components/ui/Card";

/**
 * The real runtime exercise-generation route (master prompt's explicit
 * "connect the generator to actual student-facing lesson delivery"
 * requirement) — every visit here calls the real seeded generation engine
 * through the lesson's own registered widget, never a fixed pre-generated
 * database row. Not yet linked from the main lesson navigation (a direct,
 * no-frills widget-access route used mostly by e2e specs); the real
 * approval gate lives one level down, inside `getActiveExerciseInstance`
 * (`instance-store.ts`'s own `pickApprovedFamily` check — this page never
 * duplicates it), so an unapproved family's widget honestly reports
 * "not approved yet" here exactly as it would anywhere else, rather than
 * silently serving unreviewed generated content to students.
 *
 * UNIFIED LEARNING EXPERIENCE directive §8: no `preview` prop is ever
 * passed here, so an APPROVED family's widget creates a genuinely real,
 * persisted exercise instance and real evidence (just not claimed into
 * any practice_rounds row, since no practiceRoundId is threaded through
 * either) — never a stateless reviewer preview. The page's own copy must
 * not claim otherwise.
 */
export default async function PracticeDynamicPage({ params }: { params: Promise<{ lessonId: string }> }) {
  const { lessonId } = await params;
  await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson || !lesson.catalogueCode) notFound();
  const Widget = DYNAMIC_LESSON_WIDGETS[lesson.catalogueCode];
  if (!Widget) notFound();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href={`/lessons/${lesson.id}`} className="hover:text-neutral-600 dark:hover:text-neutral-300">
            {lesson.titleDa}
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Dynamisk genereret øvelse</span>
        </p>
        <h1 className="font-display mt-3 text-2xl font-bold text-neutral-900 dark:text-white">
          Dynamisk genereret øvelse: {lesson.titleDa}
        </h1>
        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
          En ny, matematisk valideret opgave genereres til dig — ikke en fast, forudberegnet opgave.
        </p>
      </div>

      <Card>
        <Widget catalogueCode={lesson.catalogueCode} />
      </Card>
    </div>
  );
}
