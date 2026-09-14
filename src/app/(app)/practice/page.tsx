import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { getLessonsOverview } from "@/lib/lessons/overview";
import { STATE_LABELS } from "@/lib/evidence/labels";

export default async function PracticeHubPage() {
  const user = await requireUser();
  const lessonsOverview = await getLessonsOverview(user.id);
  // Written/oral-practice lessons (Q01/Q03-style) don't have a Practise
  // mode — they have their own "Besvar opgaven" flow, reached from the
  // lesson hub instead.
  const practisable = lessonsOverview.filter((l) => !l.hasWrittenPractice);

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-2xl font-semibold">Øv dig</h1>
        <p className="mt-1 text-neutral-500">
          Vælg et emne — spring direkte til opgaver med trin-for-trin tjek og hints.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        {practisable.map((lesson) => (
          <Link
            key={lesson.id}
            href={`/lessons/${lesson.id}/practise`}
            className="flex items-center justify-between rounded-md border border-neutral-200 p-4 hover:bg-neutral-50 dark:border-neutral-800 dark:hover:bg-neutral-900"
          >
            <div>
              <span className="text-xs uppercase text-neutral-400">{lesson.category}</span>
              <p className="font-medium">{lesson.titleDa}</p>
            </div>
            <span className="text-sm text-neutral-500">
              {STATE_LABELS[lesson.state] ?? lesson.state}
            </span>
          </Link>
        ))}
        {practisable.length === 0 && (
          <p className="text-neutral-500">Ingen øvelser tilgængelige endnu.</p>
        )}
      </div>
    </div>
  );
}
