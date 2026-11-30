import Link from "next/link";
import { ArrowRight, PenLine, RefreshCw, AlertCircle, Compass } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getLessonsOverview, type LessonOverviewRow } from "@/lib/lessons/overview";
import { categoryIcon } from "@/lib/lessons/category-icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, IconBox } from "@/components/ui/Card";
import { StateBadge } from "@/components/ui/StateBadge";
import { EmptyState } from "@/components/ui/EmptyState";

// A queue, not a second copy of the curriculum map (that's Mine kurser) —
// only what actually needs attention right now, ranked by urgency. Real
// skill_evidence semantics, not invented ones: "retained" + a due check is a
// proactive nudge before it lapses; "needs_practice" means a recent miss
// already happened; "demonstrated_supported" means started but not yet
// independent. See src/lib/evidence/recompute.ts for exactly when each is
// set.
export default async function PracticeHubPage() {
  const user = await requireUser();
  const lessonsOverview = await getLessonsOverview(user.id);
  // Written/oral-practice lessons (Q01/Q03-style) don't have a Practise
  // mode — they have their own "Besvar opgaven" flow, reached from the
  // lesson hub instead.
  const practisable = lessonsOverview.filter((l) => !l.hasWrittenPractice);
  const now = new Date();

  const dueForReview = practisable.filter((l) => l.state === "retained" && l.retainedCheckAt && l.retainedCheckAt <= now);
  const needsPractice = practisable.filter((l) => l.state === "needs_practice");
  const inProgress = practisable.filter((l) => l.state === "demonstrated_supported");
  const queuedIds = new Set([...dueForReview, ...needsPractice, ...inProgress].map((l) => l.id));
  const rest = practisable.filter((l) => !queuedIds.has(l.id));
  const hasQueue = queuedIds.size > 0;

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <PageHeader
        section="Øvelser"
        title="Øvelser"
        subtitle="Det, der trænger til din opmærksomhed lige nu — ikke hele pensum på én gang."
      />

      {practisable.length === 0 ? (
        <EmptyState icon={PenLine} title="Ingen øvelser tilgængelige endnu" />
      ) : !hasQueue ? (
        <EmptyState
          icon={PenLine}
          title="Intet trænger til øvelse lige nu"
          body="Godt gået. Vælg et emne under Mine kurser, hvis du vil øve dig alligevel."
        />
      ) : (
        <div className="flex flex-col gap-6">
          <QueueSection
            title="Skal genopfriskes"
            icon={RefreshCw}
            tone="amber"
            lessons={dueForReview}
            dueForReview
            body="Du har tidligere vist dette selvstændigt over tid — det er tid til et genopfriskningstjek, før det falder ud af hukommelsen."
          />
          <QueueSection
            title="Trænger til øvelse"
            icon={AlertCircle}
            tone="orange"
            lessons={needsPractice}
            body="Et nyligt forsøg gik galt her."
          />
          <QueueSection
            title="I gang"
            icon={Compass}
            tone="blue"
            lessons={inProgress}
            body="Du er i gang, men har endnu ikke vist det helt uden støtte."
          />
        </div>
      )}

      {rest.length > 0 && (
        <details>
          <summary className="cursor-pointer text-sm font-medium text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300">
            Alle andre emner ({rest.length})
          </summary>
          <div className="mt-3 flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
            {rest.map((lesson) => (
              <Link
                key={lesson.id}
                href={`/lessons/${lesson.id}/practise`}
                className="flex items-center justify-between gap-3 py-2.5 text-sm text-neutral-700 hover:text-brand-600 dark:text-neutral-300 dark:hover:text-brand-300"
              >
                <span className="flex items-center gap-2">
                  <span className="text-xs text-neutral-400">{lesson.category}</span>
                  {lesson.titleDa}
                </span>
                <ArrowRight size={14} className="shrink-0 text-neutral-300" />
              </Link>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}

function QueueSection({
  title,
  icon,
  tone,
  body,
  lessons,
  dueForReview = false,
}: {
  title: string;
  icon: React.ComponentType<{ size?: number }>;
  tone: "amber" | "orange" | "blue";
  body: string;
  lessons: LessonOverviewRow[];
  dueForReview?: boolean;
}) {
  if (lessons.length === 0) return null;
  return (
    <section className="flex flex-col gap-3">
      <div>
        <h2 className="flex items-center gap-2 font-display text-base font-bold text-neutral-900 dark:text-white">
          <IconBox icon={icon} tone={tone} size={28} /> {title}
        </h2>
        <p className="mt-1 ml-9 text-sm text-neutral-500">{body}</p>
      </div>
      <div className="flex flex-col gap-2">
        {lessons.map((lesson) => (
          <Link key={lesson.id} href={`/lessons/${lesson.id}/practise`}>
            <Card hover className="flex items-center gap-4 py-3">
              <IconBox icon={categoryIcon(lesson.category)} tone="neutral" size={32} />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">{lesson.category}</p>
                <p className="font-medium text-neutral-900 dark:text-white">{lesson.titleDa}</p>
              </div>
              <StateBadge state={lesson.state} dueForReview={dueForReview} />
              <ArrowRight size={16} className="shrink-0 text-neutral-300" />
            </Card>
          </Link>
        ))}
      </div>
    </section>
  );
}
