import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tracks, users } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getLessonsOverview } from "@/lib/lessons/overview";
import { getStreak } from "@/lib/streaks/recompute";

export default async function DashboardPage() {
  const user = await requireUser();

  const [fullUser] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  const [track] = fullUser?.trackId
    ? await db.select().from(tracks).where(eq(tracks.id, fullUser.trackId)).limit(1)
    : [undefined];

  const lessonsOverview = await getLessonsOverview(user.id);
  const streak = await getStreak(user.id);
  const now = new Date();

  const dueForReview = lessonsOverview.filter((l) => !!l.retainedCheckAt && l.retainedCheckAt <= now);
  const notStarted = lessonsOverview.filter((l) => l.state === "not_assessed");
  const nextUp = dueForReview[0] ?? notStarted[0] ?? null;

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Velkommen, {user.name ?? user.email}</h1>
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

      {nextUp && (
        <Link
          href={`/lessons/${nextUp.id}`}
          className="flex items-center justify-between rounded-md border border-neutral-200 p-4 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900"
        >
          <div>
            <span className="text-xs uppercase text-neutral-400">
              {dueForReview.length > 0 ? "Klar til repetition" : "Kom i gang"}
            </span>
            <p className="font-medium">{nextUp.titleDa}</p>
          </div>
          <span className="text-sm text-neutral-500">Fortsæt →</span>
        </Link>
      )}

      {dueForReview.length > 1 && (
        <p className="text-sm text-neutral-500">
          {dueForReview.length} emner er klar til repetition —{" "}
          <Link href="/courses" className="underline">
            se dem alle
          </Link>
          .
        </p>
      )}

      <Link href="/courses" className="self-start text-sm font-medium underline">
        Se alle dine kurser →
      </Link>
    </div>
  );
}
