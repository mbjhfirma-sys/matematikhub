import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  lessons,
  lessonVideos,
  lessonProgress,
  lessonFeedback,
  quizzes,
} from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrCreateNote } from "@/lib/notes/actions";
import { VideoPlayer } from "@/components/lessons/VideoPlayer";
import { FeedbackWidget } from "@/components/lessons/FeedbackWidget";
import { NotesEditor } from "@/components/notes/NotesEditor";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const user = await requireUser();

  const [lesson] = await db
    .select()
    .from(lessons)
    .where(eq(lessons.id, lessonId))
    .limit(1);
  if (!lesson) notFound();

  const [video] = await db
    .select()
    .from(lessonVideos)
    .where(eq(lessonVideos.lessonId, lesson.id))
    .limit(1);

  const [progress] = video
    ? await db
        .select()
        .from(lessonProgress)
        .where(
          and(
            eq(lessonProgress.userId, user.id),
            eq(lessonProgress.lessonVideoId, video.id),
          ),
        )
        .limit(1)
    : [undefined];

  const [feedback] = video
    ? await db
        .select()
        .from(lessonFeedback)
        .where(
          and(
            eq(lessonFeedback.userId, user.id),
            eq(lessonFeedback.lessonVideoId, video.id),
          ),
        )
        .limit(1)
    : [undefined];

  const note = await getOrCreateNote(lesson.id);

  const [quiz] = await db
    .select()
    .from(quizzes)
    .where(eq(quizzes.topicId, lesson.topicId))
    .limit(1);

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">{lesson.titleDa}</h1>
        {lesson.descriptionDa && (
          <p className="mt-1 text-neutral-500">{lesson.descriptionDa}</p>
        )}
      </div>

      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        <div className="flex flex-col gap-6">
          {video ? (
            <VideoPlayer
              lessonVideoId={video.id}
              videoUrl={video.videoUrl}
              posterImageUrl={video.posterImageUrl}
              initialPositionSeconds={progress?.lastPositionSeconds ?? 0}
            />
          ) : (
            <p className="text-neutral-500">
              Der er endnu ikke uploadet en video til denne lektion.
            </p>
          )}

          {video && (
            <FeedbackWidget
              lessonVideoId={video.id}
              initialRating={feedback?.rating}
              initialComment={feedback?.comment}
            />
          )}

          {quiz && (
            <Link
              href={`/quizzes/${quiz.id}/attempt`}
              className="self-start rounded-md bg-neutral-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-neutral-900"
            >
              Tag quiz: {quiz.titleDa}
            </Link>
          )}
        </div>

        <NotesEditor lessonId={lesson.id} initialContent={note.content} />
      </div>
    </div>
  );
}
