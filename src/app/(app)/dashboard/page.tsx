import Link from "next/link";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, trackLessonMappings, tracks, users, skillEvidence, skills } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { STATE_LABELS } from "@/lib/evidence/labels";
import { getStreak } from "@/lib/streaks/recompute";

export default async function DashboardPage() {
  const user = await requireUser();

  const [fullUser] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);

  const [track] = fullUser?.trackId
    ? await db.select().from(tracks).where(eq(tracks.id, fullUser.trackId)).limit(1)
    : [undefined];

  const availableLessons = await db
    .select({
      id: lessons.id,
      titleDa: lessons.titleDa,
      category: lessons.category,
      sortOrder: trackLessonMappings.sortOrder,
    })
    .from(trackLessonMappings)
    .innerJoin(lessons, eq(trackLessonMappings.lessonId, lessons.id))
    .where(
      fullUser?.trackId
        ? and(
            eq(trackLessonMappings.trackId, fullUser.trackId),
            eq(trackLessonMappings.publicationStatus, "published"),
          )
        : eq(trackLessonMappings.publicationStatus, "published"),
    )
    .orderBy(trackLessonMappings.sortOrder);

  const evidenceRows = await db
    .select({
      lessonId: skills.lessonId,
      state: skillEvidence.state,
      retainedCheckAt: skillEvidence.retainedCheckAt,
    })
    .from(skillEvidence)
    .innerJoin(skills, eq(skills.id, skillEvidence.skillId))
    .where(eq(skillEvidence.userId, user.id));

  const evidenceByLesson = new Map(evidenceRows.map((r) => [r.lessonId, r]));
  const now = new Date();
  const streak = await getStreak(user.id);

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            Velkommen, {user.name ?? user.email}
          </h1>
          <p className="mt-2 text-neutral-500">
            {track ? `Dit spor: ${track.displayName}` : "Fortsæt hvor du slap."}
          </p>
        </div>
        {streak && streak.currentStreak > 0 && (
          <div className="rounded-md border border-neutral-200 px-4 py-2 text-right dark:border-neutral-800">
            <p className="text-xl font-semibold tabular-nums">{streak.currentStreak}</p>
            <p className="text-xs text-neutral-500">
              {streak.currentStreak === 1 ? "dag i træk" : "dage i træk"}
              {streak.freezesAvailable > 0 &&
                ` · ${streak.freezesAvailable} ${streak.freezesAvailable === 1 ? "frysning" : "frysninger"} tilbage`}
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3">
        {availableLessons.map((lesson) => {
          const evidence = evidenceByLesson.get(lesson.id);
          const dueForReview = !!evidence?.retainedCheckAt && evidence.retainedCheckAt <= now;
          return (
            <Link
              key={lesson.id}
              href={`/lessons/${lesson.id}`}
              className="flex items-center justify-between rounded-md border border-neutral-200 p-4 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900"
            >
              <div>
                <span className="text-xs uppercase text-neutral-400">{lesson.category}</span>
                <p className="font-medium">{lesson.titleDa}</p>
              </div>
              {dueForReview ? (
                <span className="rounded-full bg-amber-100 px-3 py-1 text-sm font-medium text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                  Klar til repetition
                </span>
              ) : (
                <span className="text-sm text-neutral-500">
                  {STATE_LABELS[evidence?.state ?? "not_assessed"]}
                </span>
              )}
            </Link>
          );
        })}
        {availableLessons.length === 0 && (
          <p className="text-neutral-500">Ingen lektioner tilgængelige endnu.</p>
        )}
      </div>
    </div>
  );
}
