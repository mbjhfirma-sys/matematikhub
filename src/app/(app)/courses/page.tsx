import Link from "next/link";
import { ArrowRight, BookOpen, Mic, Layers } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getCourseCatalogue, getStudentTrack, type CourseCatalogueRow } from "@/lib/lessons/overview";
import { getChaptersByCategory, type ChapterListItem } from "@/lib/lessons/chapters";
import { categoryIcon, categoryDescription, CATEGORY_ORDER } from "@/lib/lessons/category-icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, IconBox } from "@/components/ui/Card";
import { StateBadge } from "@/components/ui/StateBadge";
import { EmptyState } from "@/components/ui/EmptyState";

export default async function CoursesPage() {
  const user = await requireUser();
  const [catalogue, track, chapterList] = await Promise.all([
    getCourseCatalogue(user.id),
    getStudentTrack(user.id),
    getChaptersByCategory(),
  ]);
  const now = new Date();
  // Confirmed from the official 2024-læreplan: stx C-niveau has no written
  // exam at all, purely oral — a fact worth surfacing once, clearly, rather
  // than as a per-lesson badge repeated 30+ times.
  const isOralOnlyTrack = track?.programme === "stx" && track.level === "c";

  const byCategory = new Map<string, CourseCatalogueRow[]>();
  for (const lesson of catalogue) {
    const group = byCategory.get(lesson.category) ?? [];
    group.push(lesson);
    byCategory.set(lesson.category, group);
  }
  const orderedCategories = [
    ...CATEGORY_ORDER.filter((c) => byCategory.has(c)),
    ...[...byCategory.keys()].filter((c) => !CATEGORY_ORDER.includes(c)),
  ];
  const actionableCount = catalogue.filter((l) => l.isActionable).length;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeader
        section="Mine kurser"
        title="Mine kurser"
        subtitle={
          catalogue.length > 0
            ? `${actionableCount} af ${catalogue.length} emner i dit spor er klar til dig nu — resten er på vej.`
            : "Alle emner i dit spor, og hvor langt du er nået i hvert af dem."
        }
      />

      {isOralOnlyTrack && (
        <div className="flex items-start gap-3 rounded-xl border border-brand-200 bg-brand-50 p-4 text-sm text-neutral-700 dark:border-brand-900 dark:bg-brand-900/20 dark:text-neutral-300">
          <Mic size={18} className="mt-0.5 shrink-0 text-brand-600 dark:text-brand-300" />
          <p>
            <strong className="font-semibold text-neutral-900 dark:text-white">Matematik C har ingen skriftlig eksamen.</strong>{" "}
            Din eksamen er mundtlig — ca. 24 minutters forberedelse og 24 minutters eksamination. Øvelserne herunder
            forbereder dig fagligt, men husk også at træne på at forklare dine løsninger højt.
          </p>
        </div>
      )}

      {catalogue.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="Ingen kurser tilgængelige endnu"
          body="Vælg dit spor under Studieprofil for at se dit fulde forløb."
        />
      ) : (
        <div className="flex flex-col gap-10">
          {orderedCategories.map((category) => {
            const categoryLessons = byCategory.get(category)!;
            const CategoryIcon = categoryIcon(category);
            const available = categoryLessons.filter((l) => l.isActionable).length;
            // Lessons already grouped into a chapter get a chapter card
            // instead of an individual lesson card — everything else (the
            // vast majority of the catalogue so far) keeps the flat grid.
            const chapterIdsPresent = new Set(categoryLessons.map((l) => l.chapterId).filter((id): id is string => !!id));
            const categoryChapters = chapterList.filter((c) => c.category === category && chapterIdsPresent.has(c.id));
            const ungroupedLessons = categoryLessons.filter((l) => !l.chapterId);
            return (
              <section key={category} className="flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <IconBox icon={CategoryIcon} />
                  <div className="min-w-0 flex-1">
                    <h2 className="font-display text-lg font-bold text-neutral-900 dark:text-white">
                      {category}
                    </h2>
                    {categoryDescription(category) && (
                      <p className="text-sm text-neutral-500">{categoryDescription(category)}</p>
                    )}
                  </div>
                  <span className="shrink-0 text-xs font-medium text-neutral-400">
                    {available} af {categoryLessons.length} tilgængelige
                  </span>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {categoryChapters.map((chapter) => (
                    <ChapterCard
                      key={chapter.id}
                      chapter={chapter}
                      afsnitCount={categoryLessons.filter((l) => l.chapterId === chapter.id).length}
                    />
                  ))}
                  {ungroupedLessons.map((lesson) =>
                    lesson.isActionable ? (
                      <ActionableLessonCard
                        key={lesson.id}
                        lesson={lesson}
                        now={now}
                        showExamScopeTag={!isOralOnlyTrack}
                      />
                    ) : (
                      <DraftLessonCard key={lesson.id} lesson={lesson} showExamScopeTag={!isOralOnlyTrack} />
                    ),
                  )}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

function ChapterCard({ chapter, afsnitCount }: { chapter: ChapterListItem; afsnitCount: number }) {
  return (
    <Link href={`/chapters/${chapter.id}`}>
      <Card hover className="flex h-full items-start gap-4 border-brand-200 dark:border-brand-800">
        <IconBox icon={Layers} tone="brand" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-brand-500 uppercase">Kapitel</p>
          <p className="mt-0.5 font-medium text-neutral-900 dark:text-white">{chapter.titleDa}</p>
          <p className="mt-1 text-sm text-neutral-500">{afsnitCount} afsnit</p>
        </div>
        <ArrowRight size={16} className="mt-1 shrink-0 text-neutral-300" />
      </Card>
    </Link>
  );
}

function ActionableLessonCard({
  lesson,
  now,
  showExamScopeTag,
}: {
  lesson: CourseCatalogueRow;
  now: Date;
  showExamScopeTag: boolean;
}) {
  const dueForReview = !!lesson.retainedCheckAt && lesson.retainedCheckAt <= now;
  return (
    <Link href={`/lessons/${lesson.id}`}>
      <Card hover className="flex h-full items-start gap-4">
        <IconBox icon={categoryIcon(lesson.category)} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">{lesson.category}</p>
          <p className="mt-0.5 font-medium text-neutral-900 dark:text-white">{lesson.titleDa}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <StateBadge state={lesson.state} dueForReview={dueForReview} />
            {showExamScopeTag && <ExamScopeTag lesson={lesson} />}
          </div>
        </div>
        <ArrowRight size={16} className="mt-1 shrink-0 text-neutral-300" />
      </Card>
    </Link>
  );
}

function DraftLessonCard({ lesson, showExamScopeTag }: { lesson: CourseCatalogueRow; showExamScopeTag: boolean }) {
  return (
    <Link href={`/lessons/${lesson.id}`}>
      <Card hover className="flex h-full items-start gap-4">
        <IconBox icon={categoryIcon(lesson.category)} tone="neutral" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">{lesson.category}</p>
          <p className="mt-0.5 font-medium text-neutral-600 dark:text-neutral-300">{lesson.titleDa}</p>
          <p className="mt-1 text-sm text-neutral-400">{lesson.objectiveDa}</p>
          <div className="mt-2 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
              Kommer snart · prøv en smagsprøve
            </span>
            {showExamScopeTag && <ExamScopeTag lesson={lesson} />}
          </div>
        </div>
        <ArrowRight size={16} className="mt-1 shrink-0 text-neutral-300" />
      </Card>
    </Link>
  );
}

function ExamScopeTag({ lesson }: { lesson: CourseCatalogueRow }) {
  if (lesson.writtenExamStatus !== "excluded") return null;
  return (
    <span
      className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
      title="Indgår ikke i den skriftlige eksamen på dit niveau — kun i den mundtlige"
    >
      Kun mundtlig
    </span>
  );
}
