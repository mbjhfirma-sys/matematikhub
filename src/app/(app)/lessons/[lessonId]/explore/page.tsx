import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { ArrowRight, Lightbulb } from "lucide-react";
import { db } from "@/lib/db";
import { lessons, skills } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { isReviewer } from "@/lib/auth/reviewer";
import { getPublishedContentBlocks, getCompletedBlockIds, getDynamicActivityStepBlocks, type ClientLessonContentBlock } from "@/lib/lessons/content-blocks";
import { GeoGebraApplet } from "@/components/geogebra/GeoGebraApplet";
import { LessonStepPath } from "@/components/lessons/LessonStepPath";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export default async function ExplorePage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const user = await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) notFound();

  const contentBlocks = await getPublishedContentBlocks(lesson.id);
  const completedBlockIds =
    contentBlocks.length > 0
      ? await getCompletedBlockIds(user.id, contentBlocks.map((b) => b.id))
      : new Set<string>();

  // Append the runtime-generated exercise (and any teaching-mode
  // exploration) as real steps in the normal lesson flow — via the shared
  // lesson-composition service (content-blocks.ts's own
  // getDynamicActivityStepBlocks), the SAME one ChapterPlayer now uses, so
  // this page and the primary Mine kurser chapter flow can never drift
  // apart again. Computed AFTER getCompletedBlockIds so a synthetic,
  // non-UUID id is never passed into that DB query.
  const dynamicBlocks = await getDynamicActivityStepBlocks(lesson.catalogueCode, isReviewer(user.email));
  const allBlocks: ClientLessonContentBlock[] = [...contentBlocks, ...dynamicBlocks];

  // Written/oral-practice lessons (Q01/Q03) have no Practise mode — they
  // have no question_versions at all, so pointing this CTA at /practise
  // would silently land on an empty "no more questions" state.
  const nextHref = lesson.writtenPracticeConfig
    ? `/lessons/${lesson.id}/respond`
    : `/lessons/${lesson.id}/practise`;
  const nextLabel = lesson.writtenPracticeConfig ? "Klar til at besvare" : "Klar til at øve dig";

  // /practise and /respond both 404 without a `skills` row (see
  // tools/seed-curriculum-catalogue.ts) — a lesson authored only on the
  // content-block engine (e.g. the HF Matematik C import) has none, so skip
  // the CTA entirely rather than linking into a guaranteed 404.
  const [skill] = await db.select({ id: skills.id }).from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);
  const showNextCta = !!skill;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href={`/lessons/${lesson.id}`} className="hover:text-neutral-600 dark:hover:text-neutral-300">
            {lesson.titleDa}
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Udforsk</span>
        </p>
        <h1 className="mt-3 font-display text-2xl font-bold text-neutral-900 dark:text-white">
          Udforsk: {lesson.titleDa}
        </h1>
      </div>

      {allBlocks.length > 0 ? (
        <LessonStepPath blocks={allBlocks} initialCompletedIds={[...completedBlockIds]} lessonId={lesson.id} />
      ) : (
        <>
          {lesson.explanationDa && (
            <div className="leading-relaxed whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
              {lesson.explanationDa}
            </div>
          )}

          {lesson.workedExampleDa && (
            <Card>
              <div className="flex items-center gap-2 font-medium text-neutral-900 dark:text-white">
                <Lightbulb size={16} className="text-brand-500" /> Løst eksempel
              </div>
              <div className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-400">
                {lesson.workedExampleDa}
              </div>
            </Card>
          )}

          {lesson.exploreGeogebraConfig && (
            <div className="flex flex-col gap-2">
              <h2 className="font-medium text-neutral-900 dark:text-white">Prøv det selv</h2>
              {lesson.exploreGeogebraConfig.promptDa && (
                <p className="text-sm text-neutral-600 dark:text-neutral-400">
                  {lesson.exploreGeogebraConfig.promptDa}
                </p>
              )}
              <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
                <GeoGebraApplet
                  appName={lesson.exploreGeogebraConfig.appName}
                  setupCommands={lesson.exploreGeogebraConfig.setupCommands}
                />
              </div>
            </div>
          )}
        </>
      )}

      {showNextCta && (
        <Link href={nextHref} className="self-start">
          <Button>
            {nextLabel} <ArrowRight size={15} />
          </Button>
        </Link>
      )}
    </div>
  );
}
