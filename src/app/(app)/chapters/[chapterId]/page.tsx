import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth/session";
import { isReviewer } from "@/lib/auth/reviewer";
import { getChapterWithAfsnit, findResumePoint } from "@/lib/lessons/chapters";
import { getOrCreateNote } from "@/lib/notes/actions";
import { getLessonDiscussionHistory } from "@/lib/lessons/discuss-actions";
import { categoryIcon } from "@/lib/lessons/category-icon";
import { ChapterPlayer } from "@/components/lessons/ChapterPlayer";
import { IconBox } from "@/components/ui/Card";

export default async function ChapterPage({
  params,
}: {
  params: Promise<{ chapterId: string }>;
}) {
  const { chapterId } = await params;
  const user = await requireUser();

  const chapter = await getChapterWithAfsnit(chapterId, user.id, isReviewer(user.email));
  if (!chapter) notFound();

  const CategoryIcon = categoryIcon(chapter.category);

  // Resume on the student's actual first not-yet-completed step — derived
  // from the completion data already loaded, no separate "last visited"
  // query needed.
  const resumePoint = findResumePoint(chapter);
  const initialLessonId = resumePoint?.lessonId ?? chapter.afsnit[0]?.lessonId ?? null;
  const initialStepId = resumePoint?.stepId ?? null;
  const [initialNote, initialDiscussHistory] = initialLessonId
    ? await Promise.all([getOrCreateNote(initialLessonId), getLessonDiscussionHistory(initialLessonId)])
    : [null, []];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <p className="text-sm text-neutral-400">
        <Link href="/courses" className="hover:text-neutral-600 dark:hover:text-neutral-300">
          Mine kurser
        </Link>
        <span className="mx-1.5">›</span>
        <span className="text-neutral-600 dark:text-neutral-300">{chapter.category}</span>
        <span className="mx-1.5">›</span>
        <span className="text-neutral-600 dark:text-neutral-300">{chapter.titleDa}</span>
      </p>

      <div className="flex items-start gap-4">
        <IconBox icon={CategoryIcon} size={48} />
        <div>
          <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">{chapter.category}</p>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">{chapter.titleDa}</h1>
          {chapter.descriptionDa && <p className="mt-1 max-w-2xl text-neutral-500">{chapter.descriptionDa}</p>}
        </div>
      </div>

      {initialLessonId ? (
        <ChapterPlayer
          chapter={chapter}
          initialLessonId={initialLessonId}
          initialStepId={initialStepId}
          initialNoteContent={initialNote?.content ?? ""}
          initialDiscussHistory={initialDiscussHistory}
        />
      ) : (
        <p className="text-sm text-neutral-500">Dette kapitel har ingen afsnit endnu.</p>
      )}
    </div>
  );
}
