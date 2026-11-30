import type { ReactNode } from "react";
import Link from "next/link";
import { requireReviewer } from "@/lib/auth/reviewer";

/**
 * Deliberately separate from `(app)`'s layout — this is an internal
 * reviewer tool, not part of the student app shell, so it does not get the
 * student sidebar/nav. Every route under here calls `requireReviewer`
 * (via this layout), so no page underneath needs to repeat that check.
 */
export default async function InternalLayout({ children }: { children: ReactNode }) {
  await requireReviewer();

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950">
      <header className="border-b border-neutral-200 bg-white px-6 py-3 dark:border-neutral-800 dark:bg-neutral-900">
        <div className="mx-auto flex max-w-6xl items-center justify-between">
          <Link href="/admin/exercise-studio" className="font-display text-base font-semibold text-neutral-900 dark:text-white">
            Exercise Studio <span className="text-xs font-normal text-neutral-400">(internt, kun reviewere)</span>
          </Link>
          <Link href="/dashboard" className="text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300">
            ← Til appen
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}
