"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Menu, X, Lightbulb, Settings } from "lucide-react";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { SignOutButton } from "@/app/(app)/SignOutButton";

// The app shell's own <aside> (AppLayout) has no responsive handling at all
// — confirmed broken by screenshot at 390px width — and is hidden below the
// lg breakpoint there. This renders the same content (brand, nav, tip card,
// profile, sign-out) as a top bar + slide-over drawer for narrower
// viewports, reusing SidebarNav rather than duplicating its link list.
export function MobileNavBar({
  initial,
  trackDisplayName,
}: {
  initial: string;
  trackDisplayName?: string;
}) {
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open]);

  return (
    <>
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-neutral-200 bg-white px-4 py-3 print:hidden lg:hidden dark:border-neutral-800 dark:bg-neutral-900">
        <Link href="/dashboard" className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-display text-base font-bold text-white">
            m
          </span>
          <span className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100">
            LearnMath<span className="text-brand-500">.</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Åbn menu"
          className="rounded-md p-2 text-neutral-600 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-800"
        >
          <Menu size={22} />
        </button>
      </header>

      {open && (
        <div className="fixed inset-0 z-50 flex lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Luk menu"
            onClick={() => setOpen(false)}
            className="flex-1 bg-black/40"
          />
          <div className="flex h-full w-72 max-w-[80vw] flex-col overflow-y-auto border-l border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900">
            <div className="flex items-center justify-between px-5 py-5">
              <span className="flex items-center gap-2">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 font-display text-base font-bold text-white">
                  m
                </span>
                <span className="font-display text-lg font-semibold text-neutral-900 dark:text-neutral-100">
                  LearnMath<span className="text-brand-500">.</span>
                </span>
              </span>
              <button
                type="button"
                ref={closeButtonRef}
                onClick={() => setOpen(false)}
                aria-label="Luk menu"
                className="rounded-md p-1.5 text-neutral-400 hover:bg-neutral-100 dark:hover:bg-neutral-800"
              >
                <X size={18} />
              </button>
            </div>

            <p className="px-6 pb-2 text-[11px] font-medium tracking-wide text-neutral-400 uppercase dark:text-neutral-500">
              Dit læringsrum
            </p>

            <div onClick={() => setOpen(false)}>
              <SidebarNav />
            </div>

            <div className="mx-3 mt-6 flex flex-col gap-1.5 rounded-xl bg-brand-50 p-4 dark:bg-brand-900/30">
              <Lightbulb size={18} className="text-brand-600 dark:text-brand-300" />
              <p className="text-sm font-semibold text-neutral-800 dark:text-neutral-100">Forstå det. Brug det.</p>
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
                <p className="truncate text-xs text-neutral-500">{trackDisplayName ?? "Vælg uddannelse og niveau"}</p>
              </div>
              <Link
                href="/settings"
                onClick={() => setOpen(false)}
                aria-label="Studieprofil"
                className="shrink-0 rounded-md p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700 dark:hover:bg-neutral-800 dark:hover:text-neutral-200"
              >
                <Settings size={16} />
              </Link>
            </div>
            <div className="border-t border-neutral-200 px-4 py-3 dark:border-neutral-800">
              <SignOutButton />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
