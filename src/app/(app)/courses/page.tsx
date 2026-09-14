import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { getLessonsOverview } from "@/lib/lessons/overview";
import { STATE_LABELS } from "@/lib/evidence/labels";

export default async function CoursesPage() {
  const user = await requireUser();
  const lessonsOverview = await getLessonsOverview(user.id);
  const now = new Date();

  return (
    <div className="flex flex-col gap-8">
      <h1 className="text-2xl font-semibold">Mine kurser</h1>

      <div className="flex flex-col gap-3">
        {lessonsOverview.map((lesson) => {
          const dueForReview = !!lesson.retainedCheckAt && lesson.retainedCheckAt <= now;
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
                <span className="text-sm text-neutral-500">{STATE_LABELS[lesson.state] ?? lesson.state}</span>
              )}
            </Link>
          );
        })}
        {lessonsOverview.length === 0 && (
          <p className="text-neutral-500">Ingen lektioner tilgængelige endnu.</p>
        )}
      </div>
    </div>
  );
}
