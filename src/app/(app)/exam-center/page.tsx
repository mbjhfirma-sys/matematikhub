import Link from "next/link";
import { ArrowRight, GraduationCap, Mic, PenLine, CheckCircle2 } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getLessonsOverview, type LessonOverviewRow } from "@/lib/lessons/overview";
import { getOralExamContext } from "@/lib/oral-exam/service";
import { getMockExamAvailability } from "@/lib/mock-exam/service";
import { categoryIcon } from "@/lib/lessons/category-icon";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, IconBox } from "@/components/ui/Card";
import { StateBadge } from "@/components/ui/StateBadge";
import { EmptyState } from "@/components/ui/EmptyState";

const EXAM_READY_STATES = new Set(["demonstrated_independent", "retained"]);

// A readiness dashboard, not a third copy of the lesson list (Mine kurser
// has that, Øvelser has an urgency queue) — grouped by subject, since the
// exam-prep question is "which topics am I behind on", and what's already
// ready is collapsed away rather than taking up the same space as what
// still needs work.
export default async function ExamCenterPage() {
  const user = await requireUser();
  const [lessonsOverview, oralContext, mockExamAvailability] = await Promise.all([
    getLessonsOverview(user.id),
    getOralExamContext(user.id),
    getMockExamAvailability(user.id),
  ]);
  // Written/oral-practice lessons don't have a Demonstrate mode either —
  // they're judged by self-assessment, not independent evidence, so they
  // don't belong in an "exam readiness" view.
  const demonstrable = lessonsOverview.filter((l) => !l.hasWrittenPractice);
  const ready = demonstrable.filter((l) => EXAM_READY_STATES.has(l.state));
  const notReady = demonstrable.filter((l) => !EXAM_READY_STATES.has(l.state));
  const readyPercent = demonstrable.length > 0 ? Math.round((ready.length / demonstrable.length) * 100) : 0;
  const now = new Date();

  const notReadyByCategory = new Map<string, LessonOverviewRow[]>();
  for (const lesson of notReady) {
    const group = notReadyByCategory.get(lesson.category) ?? [];
    group.push(lesson);
    notReadyByCategory.set(lesson.category, group);
  }

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <PageHeader
        section="Eksamenscenter"
        title="Eksamenscenter"
        subtitle="Her tester du dig selv uden hjælp — fejl bliver først forklaret, når du har afleveret."
      />

      {oralContext && (
        <Link href="/exam-center/mundtlig">
          <Card hover className="flex items-center gap-4">
            <IconBox icon={Mic} tone="fuchsia" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-neutral-900 dark:text-white">Træn mundtlig eksamen</p>
              <p className="mt-0.5 text-sm text-neutral-500">
                {oralContext.bankSize} spørgsmål · {oralContext.prepMinutes} min. forberedelse +{" "}
                {oralContext.examMinutes} min. eksamination
              </p>
            </div>
            <ArrowRight size={16} className="shrink-0 text-neutral-300" />
          </Card>
        </Link>
      )}

      {mockExamAvailability && (
        <Link href="/eksamen/skriftlig">
          <Card hover className="flex items-center gap-4">
            <IconBox icon={PenLine} tone="fuchsia" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-neutral-900 dark:text-white">Blandet øvelsesprøve (skriftlig)</p>
              <p className="mt-0.5 text-sm text-neutral-500">
                {mockExamAvailability.templateCount * 2} opgaver · tidsbegrænset
              </p>
            </div>
            <ArrowRight size={16} className="shrink-0 text-neutral-300" />
          </Card>
        </Link>
      )}

      {demonstrable.length > 0 && (
        <Card className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="font-medium text-neutral-900 dark:text-white">Eksamenklar</span>
            <span className="font-display text-lg font-bold text-brand-600 dark:text-brand-300">
              {ready.length}/{demonstrable.length}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${readyPercent}%` }} />
          </div>
          <p className="text-sm text-neutral-500">emner er vist selvstændigt eller fastholdt over tid.</p>
        </Card>
      )}

      {demonstrable.length === 0 ? (
        <EmptyState icon={GraduationCap} title="Ingen emner tilgængelige endnu" />
      ) : (
        <>
          {notReady.length === 0 ? (
            <EmptyState
              icon={CheckCircle2}
              title="Alle emner er eksamenklar"
              body="Godt gået — vælg et emne herunder, hvis du vil holde det ved lige."
            />
          ) : (
            <div className="flex flex-col gap-6">
              {[...notReadyByCategory.entries()].map(([category, lessons]) => (
                <section key={category} className="flex flex-col gap-2">
                  <h2 className="flex items-center gap-2 text-sm font-semibold text-neutral-500">
                    <IconBox icon={categoryIcon(category)} tone="fuchsia" size={26} /> {category}
                  </h2>
                  <div className="flex flex-col gap-2">
                    {lessons.map((lesson) => {
                      const dueForReview = !!lesson.retainedCheckAt && lesson.retainedCheckAt <= now;
                      return (
                        <Link key={lesson.id} href={`/lessons/${lesson.id}/demonstrate`}>
                          <Card hover className="flex items-center gap-4 py-3">
                            <div className="min-w-0 flex-1">
                              <p className="font-medium text-neutral-900 dark:text-white">{lesson.titleDa}</p>
                            </div>
                            <StateBadge state={lesson.state} dueForReview={dueForReview} />
                            <ArrowRight size={16} className="shrink-0 text-neutral-300" />
                          </Card>
                        </Link>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          )}

          {ready.length > 0 && (
            <details>
              <summary className="cursor-pointer text-sm font-medium text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300">
                Allerede eksamenklar ({ready.length})
              </summary>
              <div className="mt-3 flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
                {ready.map((lesson) => (
                  <Link
                    key={lesson.id}
                    href={`/lessons/${lesson.id}/demonstrate`}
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
        </>
      )}
    </div>
  );
}
