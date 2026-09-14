import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, skills, skillEvidence } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrCreateNote } from "@/lib/notes/actions";
import { getPublishedPrerequisites } from "@/lib/curriculum/prerequisites";
import { getRelatedCalculators } from "@/lib/calculators/related";
import { VideoOrPlaceholder } from "@/components/lessons/VideoOrPlaceholder";
import { NotesEditor } from "@/components/notes/NotesEditor";
import { STATE_LABELS } from "@/lib/evidence/labels";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const user = await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) notFound();

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);

  const [evidence] = skill
    ? await db
        .select()
        .from(skillEvidence)
        .where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id)))
        .limit(1)
    : [undefined];

  const note = await getOrCreateNote(lesson.id);
  const prerequisites = skill ? await getPublishedPrerequisites(skill.id, user.id) : [];
  const relatedCalculators = getRelatedCalculators(lesson.catalogueCode);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">{lesson.titleDa}</h1>
        <p className="mt-1 text-neutral-500">{lesson.objectiveDa}</p>
        <p className="mt-2 text-sm text-neutral-400">
          Status: {STATE_LABELS[evidence?.state ?? "not_assessed"]}
        </p>

        {prerequisites.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-neutral-500">Forudsætning:</span>
            {prerequisites.map((p) => (
              <Link
                key={p.lessonId}
                href={`/lessons/${p.lessonId}`}
                className="rounded-full border border-neutral-300 px-3 py-1 hover:bg-neutral-50 dark:border-neutral-700 dark:hover:bg-neutral-900"
              >
                {p.titleDa} · {STATE_LABELS[p.evidenceState] ?? p.evidenceState}
              </Link>
            ))}
          </div>
        )}
      </div>

      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          <VideoOrPlaceholder videoUrl={lesson.videoUrl} titleDa={lesson.titleDa} />

          <div className="flex flex-wrap gap-3">
            <Link
              href={`/lessons/${lesson.id}/explore`}
              className="rounded-md border border-neutral-300 px-4 py-2 font-medium dark:border-neutral-700"
            >
              Udforsk
            </Link>
            {lesson.writtenPracticeConfig ? (
              // Communication-practice lessons (Q01/Q03): one composed
              // response, not a bank of interchangeable questions — no
              // Practise/Demonstrate modes to offer.
              <Link
                href={`/lessons/${lesson.id}/respond`}
                className="rounded-md bg-neutral-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-neutral-900"
              >
                Besvar opgaven
              </Link>
            ) : (
              <>
                <Link
                  href={`/lessons/${lesson.id}/practise`}
                  className="rounded-md bg-neutral-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-neutral-900"
                >
                  Øv dig
                </Link>
                <Link
                  href={`/lessons/${lesson.id}/demonstrate`}
                  className="rounded-md border border-neutral-300 px-4 py-2 font-medium dark:border-neutral-700"
                >
                  Vis hvad du kan
                </Link>
              </>
            )}
          </div>

          {relatedCalculators.length > 0 && (
            <div className="text-sm">
              <span className="text-neutral-500">Tjek dine svar med: </span>
              {relatedCalculators.map((calc, i) => (
                <span key={calc.slug}>
                  {i > 0 && ", "}
                  <Link href={`/calculators/${calc.slug}`} className="underline">
                    {calc.titleDa}
                  </Link>
                </span>
              ))}
            </div>
          )}
        </div>

        <NotesEditor lessonId={lesson.id} initialContent={note.content} />
      </div>
    </div>
  );
}
