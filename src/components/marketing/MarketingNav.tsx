import Link from "next/link";

const LINKS = [
  { href: "#tracks", label: "Spor" },
  { href: "#how-it-works", label: "Sådan fungerer det" },
  { href: "#features", label: "Funktioner" },
  { href: "#opgaver", label: "Opgaver" },
] as const;

const TOP_BAR_ITEMS = [
  "Gratis at oprette",
  "Dansk gymnasiepensum",
  "STX, HHX og HTX",
] as const;

export function MarketingNav() {
  return (
    <header className="sticky top-0 z-10 border-b border-[var(--mkt-grid)] bg-[var(--mkt-paper)]/90 backdrop-blur">
      <div className="bg-[var(--mkt-ink)] px-6 py-1.5 text-center text-xs font-medium text-[var(--mkt-paper)]">
        {TOP_BAR_ITEMS.join("  |  ")}
      </div>
      <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <span className="font-[family-name:var(--font-display)] text-lg font-semibold">
          LearnMath
        </span>

        <nav className="hidden items-center gap-8 text-sm font-medium text-[var(--mkt-ink-soft)] md:flex">
          {LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-[var(--mkt-ink)]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-5">
          <Link
            href="/signin"
            className="text-sm font-medium text-[var(--mkt-ink-soft)] transition-colors hover:text-[var(--mkt-ink)]"
          >
            Log ind
          </Link>
          <Link
            href="/signup"
            className="rounded-sm bg-[var(--mkt-teal)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--mkt-teal-dark)]"
          >
            Opret konto
          </Link>
        </div>
      </div>
    </header>
  );
}
