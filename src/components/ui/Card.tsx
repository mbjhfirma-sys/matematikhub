import type { ReactNode, HTMLAttributes } from "react";

export function Card({
  children,
  className = "",
  hover = false,
  ...rest
}: {
  children: ReactNode;
  className?: string;
  hover?: boolean;
} & HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={`rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900 ${
        hover ? "transition-colors hover:border-brand-200 dark:hover:border-brand-800" : ""
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

export function IconBox({
  icon: Icon,
  tone = "brand",
  size = 40,
}: {
  icon: React.ComponentType<{ size?: number }>;
  tone?: "brand" | "emerald" | "fuchsia" | "amber" | "orange" | "blue" | "neutral";
  size?: number;
}) {
  const tones: Record<string, string> = {
    brand: "bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300",
    emerald: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300",
    fuchsia: "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950 dark:text-fuchsia-300",
    amber: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300",
    // Matches StateBadge's needs_practice/demonstrated_supported tones
    // exactly, so a lesson's icon color agrees with its own badge color.
    orange: "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300",
    blue: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
    neutral: "bg-neutral-100 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400",
  };
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg ${tones[tone]}`}
      style={{ width: size, height: size }}
    >
      <Icon size={Math.round(size * 0.45)} />
    </span>
  );
}
