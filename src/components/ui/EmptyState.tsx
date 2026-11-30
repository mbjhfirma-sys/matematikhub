import type { ReactNode } from "react";

export function EmptyState({
  icon: Icon,
  title,
  body,
  action,
}: {
  icon: React.ComponentType<{ size?: number }>;
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-neutral-300 px-6 py-14 text-center dark:border-neutral-700">
      <span className="mb-1 flex h-12 w-12 items-center justify-center rounded-full bg-neutral-100 text-neutral-400 dark:bg-neutral-800">
        <Icon size={22} />
      </span>
      <p className="font-medium text-neutral-700 dark:text-neutral-200">{title}</p>
      {body && <p className="max-w-sm text-sm text-neutral-500">{body}</p>}
      {action}
    </div>
  );
}
