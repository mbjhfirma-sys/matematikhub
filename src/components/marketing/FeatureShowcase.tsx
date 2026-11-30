import Link from "next/link";
import { CheckCircle2, Printer, Video } from "lucide-react";

function CalculatorVisual() {
  return (
    <div className="rounded-xl border border-[var(--mkt-grid)] bg-[var(--mkt-white)] p-5">
      <p className="text-xs font-medium text-[var(--mkt-ink-soft)]">
        Pythagoras
      </p>
      <svg
        viewBox="0 0 220 140"
        className="mt-3 h-32 w-full text-[var(--mkt-ink-soft)]"
        role="img"
        aria-label="Retvinklet trekant med kateter 3 og 4"
      >
        <polygon
          points="20,120 140,120 20,30"
          className="fill-[var(--mkt-teal)]/10 stroke-[var(--mkt-teal)]"
          strokeWidth={2}
        />
        <text x="70" y="136" className="fill-current text-xs">
          a = 3
        </text>
        <text x="2" y="78" className="fill-current text-xs">
          b = 4
        </text>
        <text
          x="95"
          y="70"
          className="fill-[var(--mkt-teal)] text-xs font-semibold"
        >
          c = ?
        </text>
      </svg>
      <div className="mt-3 space-y-1 border-t border-[var(--mkt-grid)] pt-3 font-mono text-sm text-[var(--mkt-ink-soft)]">
        <p>c = √(3² + 4²)</p>
        <p>c = √25</p>
        <p className="font-medium text-[var(--mkt-ink)]">c = 5,00</p>
      </div>
    </div>
  );
}

function VideoVisual() {
  // Mirrors the real empty state in components/lessons/VideoOrPlaceholder.tsx:
  // a lesson with no video yet shows this placeholder, not a broken player.
  // No lesson has a video attached yet, so this is the honest current state,
  // not a mockup of a feature that doesn't exist.
  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--mkt-grid)] bg-[var(--mkt-white)] text-[var(--mkt-ink-soft)]">
      <Video size={32} strokeWidth={1.5} />
      <p className="px-4 text-center text-sm font-medium">
        Lineære funktioner
      </p>
      <p className="text-xs">Videoforklaring kommer snart</p>
    </div>
  );
}

function HintVisual() {
  const tiers = [
    { label: "Forklar begrebet", revealed: true },
    { label: "Hjælp til dette trin", revealed: false },
    { label: "Vis et lignende eksempel", revealed: false },
  ];
  return (
    <div className="rounded-xl border border-[var(--mkt-grid)] bg-[var(--mkt-white)] p-5">
      <p className="text-xs font-medium text-[var(--mkt-ink-soft)]">
        Hjælp til denne opgave
      </p>
      <div className="mt-3 flex flex-col gap-2.5">
        {tiers.map((tier) =>
          tier.revealed ? (
            <div
              key={tier.label}
              className="rounded-lg bg-[var(--mkt-teal)]/10 p-3 text-sm text-[var(--mkt-ink)]"
            >
              <p className="font-medium">{tier.label}</p>
              <p className="mt-1 text-[var(--mkt-ink-soft)]">
                En reduktion samler led af samme type — her er 3x og -x begge
                x-led.
              </p>
            </div>
          ) : (
            <div
              key={tier.label}
              className="rounded-lg border border-dashed border-[var(--mkt-grid)] p-3 text-sm text-[var(--mkt-ink-soft)]"
            >
              {tier.label}
            </div>
          ),
        )}
      </div>
    </div>
  );
}

function ProgressVisual() {
  const rows = [
    { topic: "Algebra", mastered: 70, practicing: 20 },
    { topic: "Funktioner", mastered: 45, practicing: 35 },
    { topic: "Geometri", mastered: 20, practicing: 30 },
    { topic: "Statistik", mastered: 0, practicing: 15 },
  ];
  return (
    <div className="rounded-xl border border-[var(--mkt-grid)] bg-[var(--mkt-white)] p-5">
      <div className="flex items-center gap-4 text-xs text-[var(--mkt-ink-soft)]">
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--mkt-teal)]" />
          Vist selvstændigt
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--mkt-gold)]" />
          Øver med støtte
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-[var(--mkt-grid)]" />
          Ikke vurderet
        </span>
      </div>
      <div className="mt-4 flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.topic}>
            <p className="mb-1 text-sm font-medium">{row.topic}</p>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-[var(--mkt-grid)]">
              <span
                className="h-full bg-[var(--mkt-teal)]"
                style={{ width: `${row.mastered}%` }}
              />
              <span
                className="h-full bg-[var(--mkt-gold)]"
                style={{ width: `${row.practicing}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function NotesVisual() {
  const notes = [
    { title: "Reduktion af udtryk", category: "Algebra" },
    { title: "Lineære funktioner", category: "Funktioner" },
    { title: "Pythagoras' sætning", category: "Geometri" },
  ];
  return (
    <div className="rounded-xl border border-[var(--mkt-grid)] bg-[var(--mkt-white)] p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-[var(--mkt-ink-soft)]">
          Dine noter
        </p>
        <Printer size={16} className="text-[var(--mkt-ink-soft)]" />
      </div>
      <div className="mt-3 flex flex-col divide-y divide-[var(--mkt-grid)]">
        {notes.map((note) => (
          <div key={note.title} className="flex items-center justify-between py-2.5">
            <span className="text-sm font-medium">{note.title}</span>
            <span className="text-xs text-[var(--mkt-ink-soft)]">
              {note.category}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const ROWS = [
  {
    badge: "Kernefunktion",
    title: "Ni regnemaskiner, trin for trin",
    body: "Fra Pythagoras til statistik — hver beregning viser hele udregningen, ikke kun svaret.",
    bullets: [
      "Viser hele udregningen, ikke kun resultatet",
      "Dækker C-, B- og A-niveau",
      "Samme metoder som i dine opgaver",
    ],
    cta: { href: "/signup", label: "👉 Prøv gratis" },
    Visual: CalculatorVisual,
  },
  {
    badge: "På vej",
    title: "Videoforklaringer til dine lektioner",
    body: "Flere lektioner får en kort videoforklaring, der ruller ud løbende. Ingen video endnu? Så får du stadig den fulde skriftlige forklaring.",
    bullets: [
      "Vises direkte på lektionssiden",
      "Erstatter ikke den skriftlige forklaring",
      "Flere lektioner tilføjes løbende",
    ],
    cta: { href: "/signup", label: "👉 Prøv gratis" },
    Visual: VideoVisual,
  },
  {
    badge: "Altid til stede",
    title: "Hjælp når du sidder fast",
    body: "Tre niveauer af hjælp — fra et begreb forklaret til et lignende eksempel løst. Du vælger selv hvor meget du har brug for.",
    bullets: [
      "Forklar begrebet",
      "Hjælp til det næste trin",
      "Vis et lignende eksempel",
    ],
    cta: { href: "/signup", label: "👉 Prøv gratis" },
    Visual: HintVisual,
  },
  {
    badge: "Overblik",
    title: "Se hvor du står",
    body: "Vi viser hvilke emner du har vist selvstændigt, hvilke du stadig øver med støtte, og hvilke der endnu ikke er vurderet.",
    bullets: [
      "Emne for emne, ikke én samlet karakter",
      "Opdateres for hver opgave du løser",
      "Følger dig fra 1.g til eksamen",
    ],
    cta: { href: "/signup", label: "👉 Prøv gratis" },
    Visual: ProgressVisual,
  },
  {
    badge: "Op til eksamen",
    title: "Dine noter, samlet ét sted",
    body: "Noter fra hver lektion følger med, når du øver dig, og kan udskrives op til eksamen.",
    bullets: [
      "Samlet pr. emne, ikke spredt i flere apps",
      "Følger med fra lektion til opgave",
      "Kan udskrives op til eksamen",
    ],
    cta: { href: "/signup", label: "👉 Prøv gratis" },
    Visual: NotesVisual,
  },
] as const;

export function FeatureShowcase() {
  return (
    <section className="border-t border-[var(--mkt-grid)] bg-[var(--mkt-wash)]">
      <div className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-xs font-medium tracking-wide text-[var(--mkt-teal)]">
            Platformens værktøjer
          </span>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold">
            Vores funktioner
          </h2>
        </div>

        {ROWS.map((row, i) => (
          <div
            key={row.title}
            className="grid items-center gap-10 rounded-2xl border border-[var(--mkt-grid)] bg-[var(--mkt-white)] p-6 shadow-sm lg:grid-cols-2 lg:gap-16 lg:p-10"
          >
            <div
              className={`flex flex-col gap-4 ${i % 2 === 1 ? "lg:order-2" : ""}`}
            >
              <span className="inline-flex w-fit items-center rounded-full bg-[var(--mkt-teal)]/10 px-3 py-1 text-xs font-medium text-[var(--mkt-teal)]">
                {row.badge}
              </span>
              <h3 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
                {row.title}
              </h3>
              <p className="text-[var(--mkt-ink-soft)]">{row.body}</p>
              <ul className="mt-1 flex flex-col gap-2">
                {row.bullets.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-center gap-2.5 text-sm"
                  >
                    <CheckCircle2
                      size={16}
                      className="shrink-0 text-[var(--mkt-teal)]"
                    />
                    {bullet}
                  </li>
                ))}
              </ul>
              <Link
                href={row.cta.href}
                className="mt-2 inline-flex w-fit items-center rounded-sm bg-[var(--mkt-teal)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--mkt-teal-dark)]"
              >
                {row.cta.label}
              </Link>
            </div>

            <div
              className={`rounded-xl bg-[var(--mkt-wash)] p-4 sm:p-6 ${i % 2 === 1 ? "lg:order-1" : ""}`}
            >
              <row.Visual />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
