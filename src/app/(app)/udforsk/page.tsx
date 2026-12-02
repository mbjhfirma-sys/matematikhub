import Link from "next/link";
import { Compass, Sparkles, PlayCircle } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getUdforskTopics, getActiveUdforskInstance, getUdforskStats } from "@/lib/udforsk/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, IconBox } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";

/**
 * Udforsk — the global, open-ended learning destination (masterplan
 * consolidation directive §11), distinct from a lesson's own per-lesson
 * "Udforsk"/explore step (§5's own explicit "keep the new global Udforsk
 * feature distinct from lesson-level conceptual exploration").
 *
 * This is the scoped first vertical slice (§12's own "prove the
 * architecture on real content before expanding it"): real topics (every
 * currently-approved exercise family, never a hardcoded list), real
 * resume behavior, real session stats — no fabricated recommendations,
 * no fabricated progress. "Anbefalet til dig," full onboarding, daily
 * challenges and the rest of §19's homepage are deliberately not all
 * built yet; what's here is real and will grow as more families earn
 * approval through the autonomous QA pipeline.
 */
export default async function UdforskPage() {
  const user = await requireUser();
  const topics = await getUdforskTopics();
  const [active, stats] = await Promise.all([getActiveUdforskInstance(user.id, topics), getUdforskStats(user.id, topics)]);

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <PageHeader
        section="Udforsk"
        title="Udforsk"
        subtitle={
          topics.length > 0
            ? "Vælg selv, hvad du vil blive bedre til. Nye emner kommer til, i takt med at de bliver godkendt."
            : "Her kommer en åben, personlig læringsrejse — ingen emner er godkendt til Udforsk endnu."
        }
      />

      {topics.length === 0 ? (
        <EmptyState
          icon={Compass}
          title="Ingen emner er klar endnu"
          body="Udforsk viser kun matematik der er fagligt godkendt. Kom tilbage snart."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Card className="flex flex-col gap-3">
              <div className="flex items-center gap-3">
                <IconBox icon={PlayCircle} tone="brand" />
                <div>
                  <p className="font-semibold text-neutral-900 dark:text-white">
                    {active ? "Fortsæt hvor du slap" : "Start en ny udfordring"}
                  </p>
                  <p className="text-sm text-neutral-500">{active ? active.titleDa : "Et tilfældigt emne fra din liste"}</p>
                </div>
              </div>
              <Link
                href={active ? `/lessons/${active.lessonId}/demonstrate?udforsk=1` : "/udforsk/next"}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700"
              >
                {active ? "Fortsæt" : "Start"}
              </Link>
            </Card>

            <Card className="flex flex-col gap-1">
              <div className="flex items-center gap-3">
                <IconBox icon={Sparkles} tone="brand" />
                <p className="font-semibold text-neutral-900 dark:text-white">Din session</p>
              </div>
              <p className="mt-2 text-sm text-neutral-500">
                <strong className="text-neutral-800 dark:text-neutral-200">{stats.today}</strong> gennemført i dag ·{" "}
                <strong className="text-neutral-800 dark:text-neutral-200">{stats.total}</strong> i alt
              </p>
            </Card>
          </div>

          <div>
            <h2 className="mb-3 text-sm font-semibold tracking-wide text-neutral-500 uppercase dark:text-neutral-400">Vælg et emne</h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {topics.map((topic) => (
                <Link key={topic.lessonId} href={`/lessons/${topic.lessonId}/demonstrate?udforsk=1`}>
                  <Card hover className="flex items-center justify-between gap-3">
                    <span className="font-medium text-neutral-800 dark:text-neutral-200">{topic.titleDa}</span>
                    <Compass size={16} className="shrink-0 text-neutral-400" />
                  </Card>
                </Link>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
