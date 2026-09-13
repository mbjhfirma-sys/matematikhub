import Link from "next/link";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons, topics, topicMastery, users } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrRefreshExamReadiness, applyRetentionDecay } from "@/lib/mastery/recompute";
import { ReadinessDashboard } from "@/components/mastery/ReadinessDashboard";

export default async function DashboardPage() {
  const user = await requireUser();

  const [fullUser] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);

  // Scope lessons to the user's own grade once they have one set; otherwise
  // show everything (e.g. accounts created before grade selection existed).
  const availableLessons = await db
    .select({
      id: lessons.id,
      titleDa: lessons.titleDa,
      topicTitleDa: topics.titleDa,
    })
    .from(lessons)
    .innerJoin(topics, eq(lessons.topicId, topics.id))
    .where(
      fullUser?.gradeLevelId
        ? and(eq(lessons.published, true), eq(topics.gradeLevelId, fullUser.gradeLevelId))
        : eq(lessons.published, true),
    );

  const masteryRows = await db
    .select({
      topicTitle: topics.titleDa,
      masteryScore: topicMastery.masteryScore,
      lastPracticedAt: topicMastery.lastPracticedAt,
    })
    .from(topicMastery)
    .innerJoin(topics, eq(topics.id, topicMastery.topicId))
    .where(eq(topicMastery.userId, user.id));

  // A brand-new user has no topic_mastery rows at all (they're only created on
  // quiz completion) — show an honest empty state rather than a fabricated 0%.
  const hasAnyActivity = masteryRows.length > 0;
  const readiness = hasAnyActivity ? await getOrRefreshExamReadiness(user.id) : null;

  const displayMastery = masteryRows.map((r) => ({
    topicTitle: r.topicTitle,
    displayScore: Math.round(applyRetentionDecay(r.masteryScore, r.lastPracticedAt)),
  }));

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">
          Velkommen, {user.name ?? user.email}
        </h1>
        <p className="mt-2 text-neutral-500">Fortsæt hvor du slap.</p>
      </div>

      <ReadinessDashboard
        overallScore={readiness?.overallScore ?? null}
        topicMastery={displayMastery}
      />

      <div className="flex flex-col gap-3">
        {availableLessons.map((lesson) => (
          <Link
            key={lesson.id}
            href={`/lessons/${lesson.id}`}
            className="rounded-md border border-neutral-200 p-4 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900"
          >
            <span className="text-xs uppercase text-neutral-400">
              {lesson.topicTitleDa}
            </span>
            <p className="font-medium">{lesson.titleDa}</p>
          </Link>
        ))}
        {availableLessons.length === 0 && (
          <p className="text-neutral-500">Ingen lektioner tilgængelige endnu.</p>
        )}
      </div>
    </div>
  );
}
