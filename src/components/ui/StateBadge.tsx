import { STATE_LABELS } from "@/lib/evidence/labels";

// One color mapping shared by every page that shows a skill_evidence state
// (courses, practice hub, exam center, progress, lesson hub) — previously
// each page re-implemented its own version of this.
const STATE_TONE: Record<string, string> = {
  not_assessed: "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400",
  needs_practice: "bg-orange-50 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  demonstrated_supported: "bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  demonstrated_independent: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300",
  retained: "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300",
};

const DUE_TONE = "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200";

export function StateBadge({ state, dueForReview = false }: { state: string; dueForReview?: boolean }) {
  if (dueForReview) {
    return (
      <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${DUE_TONE}`}>
        Klar til repetition
      </span>
    );
  }
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${STATE_TONE[state] ?? STATE_TONE.not_assessed}`}
    >
      {STATE_LABELS[state] ?? state}
    </span>
  );
}
