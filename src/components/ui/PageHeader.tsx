import type { ReactNode } from "react";

export function PageHeader({
  section,
  title,
  subtitle,
  action,
}: {
  section: string;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-400">
        Dit læringsrum <span className="mx-1.5">›</span>{" "}
        <span className="text-neutral-600 dark:text-neutral-300">{section}</span>
      </p>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">{title}</h1>
          {subtitle && <p className="mt-1 text-neutral-500">{subtitle}</p>}
        </div>
        {action}
      </div>
    </div>
  );
}
