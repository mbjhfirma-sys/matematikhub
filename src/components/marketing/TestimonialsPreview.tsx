// Placeholder section: no real student quotes exist yet. Kept isolated in
// its own component, with example content and an explicit note, so it's
// easy to find and swap for real testimonials later — not presented as
// genuine social proof in the meantime.
const EXAMPLE_QUOTES = [
  {
    initials: "MK",
    name: "Mikkel",
    role: "2.g, STX B",
    quote:
      "Jeg forstod endelig hvorfor metoden virker, ikke bare hvordan jeg skal taste den ind.",
  },
  {
    initials: "FA",
    name: "Freja",
    role: "1.g, HHX C",
    quote:
      "Jeg øver opgaver uden hjælpemidler, så jeg ved det selv til eksamen — ikke bare i timen.",
  },
  {
    initials: "NO",
    name: "Noah",
    role: "3.g, HTX A",
    quote:
      "Noterne fra hver lektion samler sig, så jeg har et samlet overblik op til eksamen.",
  },
] as const;

export function TestimonialsPreview() {
  return (
    <section className="bg-[var(--mkt-wash)]">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
          Udtalelser
        </h2>
        <p className="mt-2 max-w-[60ch] text-sm text-[var(--mkt-ink-soft)]">
          Vi bygger denne sektion med rigtige elevcitater. Indtil da er her et
          eksempel på, hvordan den kommer til at se ud.
        </p>

        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {EXAMPLE_QUOTES.map((item) => (
            <div
              key={item.name}
              className="border-l-2 border-[var(--mkt-teal)]/40 pl-5"
            >
              <p className="text-[var(--mkt-ink)]">&ldquo;{item.quote}&rdquo;</p>
              <div className="mt-4 flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--mkt-white)] text-xs font-medium text-[var(--mkt-ink-soft)]">
                  {item.initials}
                </span>
                <div className="text-sm">
                  <p className="font-medium text-[var(--mkt-ink)]">{item.name}</p>
                  <p className="text-[var(--mkt-ink-soft)]">{item.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
