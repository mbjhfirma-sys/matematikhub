const TABS = [
  "Trin-for-trin løser",
  "Regnemaskiner",
  "Videoforklaringer",
  "Eksamenscenter",
] as const;

export function WorkspaceShowcase() {
  return (
    <section className="border-b border-[var(--mkt-grid)]">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <h2 className="text-center font-[family-name:var(--font-display)] text-3xl font-semibold">
          Et komplet matematik-værksted i din browser
        </h2>
        <p className="mx-auto mt-2 max-w-[60ch] text-center text-[var(--mkt-ink-soft)]">
          Alt hvad du skal bruge til afleveringer, lektier og
          eksamensforberedelse — samlet ét sted.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-2">
          {TABS.map((tab, i) => (
            <span
              key={tab}
              className={`rounded-full px-4 py-2 text-sm font-medium ${
                i === 0
                  ? "bg-[var(--mkt-teal)] text-white"
                  : "bg-[var(--mkt-wash)] text-[var(--mkt-ink-soft)]"
              }`}
            >
              {tab}
            </span>
          ))}
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl bg-[var(--mkt-ink)] shadow-xl">
          <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
            <span className="ml-3 text-xs text-[var(--mkt-paper)]/50">
              Arbejdsområde
            </span>
          </div>

          <div className="grid gap-6 p-6 lg:grid-cols-2 lg:p-8">
            <div className="text-[var(--mkt-paper)]/90">
              <p className="text-xs tracking-wide text-[var(--mkt-paper)]/50 uppercase">
                Opgave: Andengradsligning
              </p>
              <p className="mt-2 font-mono text-lg">3x² − 12x + 9 = 0</p>
              <div className="mt-4 flex flex-col gap-2 border-t border-white/10 pt-4 font-mono text-sm text-[var(--mkt-paper)]/70">
                <p>1. Divider alle led med 3: x² − 4x + 3 = 0</p>
                <p>
                  2. Faktorisér: (x − 1)(x − 3) = 0
                </p>
                <p className="font-medium text-[var(--mkt-paper)]">
                  3. Løsning: x = 1 eller x = 3
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs tracking-wide text-[var(--mkt-paper)]/50 uppercase">
                Visuel repræsentation
              </p>
              <svg
                viewBox="0 0 220 120"
                className="mt-2 h-28 w-full text-[var(--mkt-teal)]"
                role="img"
                aria-label="Graf for 3x² − 12x + 9"
              >
                <line x1="10" y1="100" x2="210" y2="100" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <line x1="110" y1="10" x2="110" y2="100" stroke="rgba(255,255,255,0.15)" strokeWidth="1" />
                <path
                  d="M30 20 Q110 140 190 20"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  fill="none"
                />
                <circle cx="70" cy="100" r="3.5" fill="currentColor" />
                <circle cx="150" cy="100" r="3.5" fill="currentColor" />
              </svg>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
