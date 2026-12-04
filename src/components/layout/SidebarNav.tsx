"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutGrid, BookOpen, Compass, PenLine, GraduationCap, TrendingUp, NotebookText, Sigma, AlertTriangle } from "lucide-react";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Overblik", icon: LayoutGrid },
  { href: "/courses", label: "Mine kurser", icon: BookOpen },
  { href: "/udforsk", label: "Udforsk", icon: Compass },
  { href: "/practice", label: "Øvelser", icon: PenLine },
  { href: "/exam-center", label: "Eksamenscenter", icon: GraduationCap },
  { href: "/formelsamling", label: "Formelsamling", icon: Sigma },
  { href: "/progress", label: "Min udvikling", icon: TrendingUp },
  { href: "/mine-fejl", label: "Mine fejl", icon: AlertTriangle },
  { href: "/notes", label: "Noter", icon: NotebookText },
] as const;

export function SidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-0.5 px-3">
      {NAV_ITEMS.map((item) => {
        const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            className={
              isActive
                ? "flex items-center gap-2.5 rounded-lg bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-200"
                : "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-neutral-600 hover:bg-neutral-100 dark:text-neutral-400 dark:hover:bg-neutral-900"
            }
          >
            <Icon size={17} strokeWidth={2} className="shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
