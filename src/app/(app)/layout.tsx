import type { ReactNode } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { SidebarNav } from "@/components/layout/SidebarNav";
import { SignOutButton } from "./SignOutButton";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 flex-shrink-0 flex-col border-r border-neutral-200 print:hidden dark:border-neutral-800">
        <Link href="/dashboard" className="px-5 py-5 text-lg font-semibold">
          LearnMath
        </Link>

        <SidebarNav />

        <div className="mt-auto flex flex-col gap-2 border-t border-neutral-200 p-4 dark:border-neutral-800">
          <span className="truncate text-sm text-neutral-500">{user.name ?? user.email}</span>
          <SignOutButton />
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-6 py-8">{children}</main>
    </div>
  );
}
