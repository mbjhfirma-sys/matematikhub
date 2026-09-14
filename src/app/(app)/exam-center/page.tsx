import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { getLessonsOverview } from "@/lib/lessons/overview";
import { STATE_LABELS } from "@/lib/evidence/labels";

const EXAM_READY_STATES = new Set(["demonstrated_independent", "retained"]);

export default async function ExamCenterPage() {
  const user = await requireUser();
  const lessonsOverview = await getLessonsOverview(user.id);
  // Written/oral-practice lessons don't have a Demonstrate mode either —
  // they're judged by self-assessment, not independent evidence, so they
  // don't belong in an "exam readiness" view.
  const demonstrable = lessonsOverview.filter((l) => !l.hasWrittenPractice);
  const readyCount = demonstrable.filter((l) => EXAM_READY_STATES.has(l.state)).length;
  const now = new Date();

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Eksamen</h1>
        <p className="mt-1 text-neutral-500">
          Her tester du dig selv uden hjælp — fejl bliver først forklaret, når du har afleveret.
        </p>
      </div>

      {demonstrable.length > 0 && (
        <div className="rounded-md border border-neutral-200 px-4 py-3 text-sm dark:border-neutral-800">
          <span className="font-semibold">{readyCount}</span> af {demonstrable.length} emner er vist
          selvstændigt eller fastholdt over tid.
        </div>
      )}

      <div className="flex flex-col gap-3">
        {demonstrable.map((lesson) => {
          const dueForReview = !!lesson.retainedCheckAt && lesson.retainedCheckAt <= now;
          return (
            <Link
              key={lesson.id}
              href={`/lessons/${lesson.id}/demonstrate`}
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
                  {STATE_LABELS[lesson.state] ?? lesson.state}
                </span>
              )}
            </Link>
          );
        })}
        {demonstrable.length === 0 && (
          <p className="text-neutral-500">Ingen emner tilgængelige endnu.</p>
        )}
      </div>
    </div>
  );
}
