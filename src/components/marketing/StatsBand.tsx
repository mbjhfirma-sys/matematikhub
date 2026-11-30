export function StatsBand({
  trackCount,
  lessonCount,
}: {
  trackCount: number;
  lessonCount: number;
}) {
  const stats = [
    { value: trackCount, label: "spor dækket" },
    { value: lessonCount, label: "lektioner klar nu" },
    { value: 9, label: "regnemaskiner" },
  ];

  return (
    <section className="border-b border-[var(--mkt-grid)] bg-[var(--mkt-wash)]">
      <div className="mx-auto max-w-6xl px-6 py-8">
        <p className="text-center text-xs font-medium tracking-wide text-[var(--mkt-ink-soft)] uppercase">
          Bygget til dansk gymnasiepensum — STX, HHX og HTX
        </p>
        <div className="mt-4 flex flex-wrap items-center justify-center divide-x divide-[var(--mkt-grid)]">
          {stats.map((stat) => (
            <div key={stat.label} className="px-6 py-2 text-center sm:px-10">
              <p className="font-[family-name:var(--font-display)] text-3xl font-semibold text-[var(--mkt-ink)]">
                {stat.value}
              </p>
              <p className="text-sm text-[var(--mkt-ink-soft)]">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
