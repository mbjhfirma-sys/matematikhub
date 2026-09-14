import type { ReactNode } from "react";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { SignOutButton } from "./SignOutButton";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await requireUser();

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b border-neutral-200 px-6 py-4 print:hidden dark:border-neutral-800">
        <div className="flex items-center gap-6">
          <Link href="/dashboard" className="font-semibold">
            LearnMath
          </Link>
          <Link href="/progress" className="text-sm text-neutral-500 hover:underline">
            Fremskridt
          </Link>
          <Link href="/notes" className="text-sm text-neutral-500 hover:underline">
            Mine noter
          </Link>
          <Link href="/calculators" className="text-sm text-neutral-500 hover:underline">
            Regnemaskiner
          </Link>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <span className="text-neutral-500">{user.email}</span>
          <SignOutButton />
        </div>
      </header>
      <main className="px-6 py-8">{children}</main>
    </div>
  );
}
