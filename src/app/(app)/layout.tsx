import type { ReactNode } from "react";
import Link from "next/link";
import { eq } from "drizzle-orm";
import { Lightbulb, Settings } from "lucide-react";
import { db } from "@/lib/db";
import { users, tracks } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { MobileNavBar } from "@/components/layout/MobileNavBar";
import { SignOutButton } from "./SignOutButton";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();
  const [fullUser] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  const [track] = fullUser?.trackId
    ? await db.select({ displayName: tracks.displayName }).from(tracks).where(eq(tracks.id, fullUser.trackId)).limit(1)
    : [undefined];

  const initial = (user.name ?? user.email ?? "?").trim().charAt(0).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col bg-neutral-50 lg:flex-row dark:bg-neutral-950">
      {/* Below lg, the sidebar is replaced by MobileNavBar's top bar +
          slide-over drawer (same content) — confirmed broken at 390px
          width with no responsive handling at all before this fix. */}
      <MobileNavBar initial={initial} trackDisplayName={track?.displayName} />

      {/* Pinned to the viewport (not stretched to the page's full scroll
          height) — without sticky+h-screen, a tall page like the dashboard
          stretches this to match, leaving a large empty gap before the
          profile block and letting it scroll out of view. */}
      <aside className="sticky top-0 hidden h-screen w-64 flex-shrink-0 flex-col overflow-y-auto border-r border-neutral-200 bg-white print:hidden lg:flex dark:border-neutral-800 dark:bg-neutral-900">
        <Link href="/dashboard" className="flex items-center gap-2 px-5 py-5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-display text-base font-bold text-white">
            m
          </span>
          <span className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            LearnMath<span className="text-brand-500">.</span>
          </span>
        </Link>

        <p className="px-6 pb-2 text-[11px] font-medium tracking-wide text-neutral-400 uppercase dark:text-neutral-500">
          Dit læringsrum
        </p>

        <SidebarNav />

        <div className="mx-3 mt-6 flex flex-col gap-1.5 rounded-xl bg-brand-50 p-4 dark:bg-brand-900/30">
          <Lightbulb size={18} className="text-brand-600 dark:text-brand-300" />
          <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">
            Forstå det. Brug det.
          </p>
          <p className="text-xs text-neutral-600 dark:text-neutral-400">
            Små skridt. Gode spørgsmål. Matematik, der giver mening.
          </p>
        </div>

        <div className="mt-auto flex items-center gap-3 border-t border-neutral-200 p-4 dark:border-neutral-800">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-900 text-sm font-semibold text-white dark:bg-white dark:text-neutral-900">
            {initial}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">Din studieprofil</p>
            <p className="truncate text-xs text-neutral-500">
              {track ? track.displayName : "Vælg uddannelse og niveau"}
            </p>
          </div>
          <Link
            href="/settings"
            aria-label="Studieprofil"
            className="shrink-0 rounded-md p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
          >
            <Settings size={16} />
          </Link>
        </div>
        <div className="border-t border-neutral-200 px-4 py-3 dark:border-neutral-800">
          <SignOutButton />
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}
