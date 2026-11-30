import {
  Unlock,
  Lightbulb,
  SlidersHorizontal,
  Calculator,
  Flame,
  LineChart,
  type LucideIcon,
} from "lucide-react";

// Each card's icon chip uses a different tint, mixed from the page's own
// teal/gold/ink tokens — real color variety without new hues.
const VALUES: {
  icon: LucideIcon;
  tint: string;
  title: string;
  body: string;
}[] = [
  {
    icon: Unlock,
    tint: "var(--mkt-teal)",
    title: "Gratis at komme i gang",
    body: "Opret en konto og øv dig — ingen betaling krævet.",
  },
  {
    icon: Lightbulb,
    tint: "var(--mkt-gold)",
    title: "Hjælp når du sidder fast",
    body: "Tre niveauer af hjælp, fra et begreb forklaret til et eksempel løst.",
  },
  {
    icon: SlidersHorizontal,
    tint: "var(--mkt-ink)",
    title: "Tilpasser sig dit niveau",
    body: "Opgaverne følger dit spor og niveau — fra reparation til A-niveau.",
  },
  {
    icon: Calculator,
    tint: "var(--mkt-teal)",
    title: "Ni regnemaskiner",
    body: "Hver beregning viser hele udregningen, ikke kun svaret.",
  },
  {
    icon: Flame,
    tint: "var(--mkt-gold)",
    title: "Hold styr på din stime",
    body: "Øv lidt hver dag, og se din stime vokse.",
  },
  {
    icon: LineChart,
    tint: "var(--mkt-ink)",
    title: "Se dine fremskridt",
    body: "Emne for emne — ikke gættet, men vist.",
  },
];

export function ValueGrid() {
  return (
    <section className="border-t border-[var(--mkt-grid)]">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="inline-flex items-center rounded-full bg-[var(--mkt-teal)]/10 px-3 py-1 text-xs font-medium text-[var(--mkt-teal)]">
            🚀 Kom i gang nu!
          </span>
          <h2 className="mt-3 font-[family-name:var(--font-display)] text-3xl font-semibold">
            Hvorfor LearnMath
          </h2>
          <p className="mt-2 text-[var(--mkt-ink-soft)]">
            Bygget til at vise, om du rent faktisk kan opgaven — ikke kun om
            du kan genkende den.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {VALUES.map((value) => (
            <div
              key={value.title}
              className="rounded-xl border border-[var(--mkt-grid)] bg-[var(--mkt-white)] p-5"
            >
              <span
                className="flex h-11 w-11 items-center justify-center rounded-lg"
                style={{
                  backgroundColor: `color-mix(in srgb, ${value.tint} 14%, transparent)`,
                  color: value.tint,
                }}
              >
                <value.icon size={22} strokeWidth={1.75} />
              </span>
              <h3 className="mt-4 font-medium">{value.title}</h3>
              <p className="mt-1.5 text-sm text-[var(--mkt-ink-soft)]">
                {value.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
