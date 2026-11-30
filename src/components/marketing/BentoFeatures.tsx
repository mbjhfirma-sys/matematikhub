import { CheckCircle2, Flame } from "lucide-react";

function GraphCard() {
  return (
    <div className="rounded-xl bg-[var(--mkt-wash)] p-4">
      <svg
        viewBox="0 0 260 140"
        className="h-32 w-full"
        role="img"
        aria-label="Graf for f(x) = x³ - 3x + 1 med tangent ved x = 1"
      >
        <line x1="10" y1="70" x2="250" y2="70" stroke="var(--mkt-grid)" strokeWidth="1" />
        <line x1="130" y1="10" x2="130" y2="130" stroke="var(--mkt-grid)" strokeWidth="1" />
        <path
          d="M20 20 C 70 120, 100 20, 130 70 C 160 120, 190 20, 240 110"
          stroke="var(--mkt-teal)"
          strokeWidth="2.5"
          fill="none"
        />
        <line x1="90" y1="78" x2="170" y2="62" stroke="var(--mkt-gold)" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx="130" cy="70" r="4.5" fill="var(--mkt-teal)" />
      </svg>
      <div className="mt-2 flex items-center justify-between font-mono text-xs text-[var(--mkt-ink-soft)]">
        <span>Hældning f&apos;(1) = 0 (lokalt minimum)</span>
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[var(--mkt-teal)]">
        <CheckCircle2 size={14} />
        Ekstremum bekræftet
      </div>
    </div>
  );
}

function HintCard() {
  return (
    <div className="rounded-xl bg-[var(--mkt-wash)] p-4">
      <p className="text-xs font-medium text-[var(--mkt-ink-soft)]">
        Opgave: reducer 3x − (−5) − x
      </p>
      <div className="mt-3 flex flex-col gap-2">
        <div className="rounded-lg bg-[var(--mkt-teal)]/10 p-3 text-xs">
          <p className="font-medium text-[var(--mkt-ink)]">Forklar begrebet</p>
          <p className="mt-1 text-[var(--mkt-ink-soft)]">
            At ophæve en minusparentes svarer til at gange hvert led i
            parentesen med −1.
          </p>
        </div>
        <div className="rounded-lg border border-dashed border-[var(--mkt-grid)] p-2.5 text-xs text-[var(--mkt-ink-soft)]">
          Hjælp til dette trin
        </div>
        <div className="rounded-lg border border-dashed border-[var(--mkt-grid)] p-2.5 text-xs text-[var(--mkt-ink-soft)]">
          Vis et lignende eksempel
        </div>
      </div>
    </div>
  );
}

function LevelCard() {
  const bands = ["Reparation", "Kernepensum", "Avanceret"];
  return (
    <div className="rounded-xl bg-[var(--mkt-wash)] p-4">
      <p className="text-xs font-medium text-[var(--mkt-ink-soft)]">
        Dit niveau lige nu
      </p>
      <div className="mt-3 flex gap-2">
        {bands.map((band, i) => (
          <span
            key={band}
            className={`rounded-full px-3 py-1.5 text-xs font-medium ${
              i === 1
                ? "bg-[var(--mkt-teal)] text-white"
                : "bg-[var(--mkt-white)] text-[var(--mkt-ink-soft)]"
            }`}
          >
            {band}
          </span>
        ))}
      </div>
    </div>
  );
}

function ProgressCard() {
  const rows = [
    { topic: "Vektorer", status: "Vist selvstændigt", mastered: 85, practicing: 10 },
    { topic: "Differentialligninger", status: "Øver med støtte", mastered: 35, practicing: 40 },
  ];
  return (
    <div className="rounded-xl bg-[var(--mkt-wash)] p-4">
      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.topic}>
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium">{row.topic}</span>
              <span className="text-[var(--mkt-ink-soft)]">{row.status}</span>
            </div>
            <div className="mt-1 flex h-2 w-full overflow-hidden rounded-full bg-[var(--mkt-grid)]">
              <span className="h-full bg-[var(--mkt-teal)]" style={{ width: `${row.mastered}%` }} />
              <span className="h-full bg-[var(--mkt-gold)]" style={{ width: `${row.practicing}%` }} />
            </div>
          </div>
        ))}
      </div>
      <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--mkt-ink-soft)]">
        <Flame size={13} className="text-[var(--mkt-gold)]" />
        Hold din stime i gang ved at øve lidt hver dag
      </p>
    </div>
  );
}

const CARDS = [
  {
    badge: "Gratis modul",
    tag: "Geometri, tangenter & vektorer",
    title: "Interaktiv graf- og regnemaskine",
    body: "Visualiser kurver, rødder og tangenthældninger i realtid. Træk i punktet på koordinatsystemet, og se tallene opdatere sig med det samme.",
    Visual: GraphCard,
  },
  {
    badge: "Altid tilgængelig",
    tag: "Tre niveauer af hjælp",
    title: "Hjælp når du sidder fast",
    body: "Du får aldrig bare facit. Hjælpen trappes op i tre trin — fra begrebet forklaret til et lignende eksempel løst — og du styrer selv hvor meget du har brug for.",
    Visual: HintCard,
  },
  {
    badge: "Automatisk",
    tag: "Tilpasset sværhedsgrad",
    title: "Tilpasser sig dit niveau",
    body: "Opgaverne følger dit spor og niveau, fra reparation til A-niveau. Svarer du forkert gentagne gange, øver du det samme på en ny måde — ikke det næste emne.",
    Visual: LevelCard,
  },
  {
    badge: "Opdateres løbende",
    tag: "Emne for emne",
    title: "Se hvor du står",
    body: "Vi viser hvilke emner du har vist selvstændigt, hvilke du stadig øver med støtte, og hvilke der endnu ikke er vurderet — ikke én samlet karakter.",
    Visual: ProgressCard,
  },
] as const;

export function BentoFeatures() {
  return (
    <section className="border-b border-[var(--mkt-grid)]">
      <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
            Bygget til den måde, din hjerne faktisk forstår matematik på
          </h2>
          <p className="mt-2 text-[var(--mkt-ink-soft)]">
            Glem udenadslære af lange opskrifter — vi bryder metoderne ned i
            interaktive, visuelle byggeklodser.
          </p>
        </div>

        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          {CARDS.map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-[var(--mkt-grid)] bg-[var(--mkt-white)] p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-[var(--mkt-teal)]/10 px-2.5 py-1 text-[11px] font-medium text-[var(--mkt-teal)]">
                  {card.badge}
                </span>
                <span className="text-[11px] text-[var(--mkt-ink-soft)]">
                  {card.tag}
                </span>
              </div>
              <h3 className="mt-3 text-lg font-medium">{card.title}</h3>
              <p className="mt-1.5 text-sm text-[var(--mkt-ink-soft)]">
                {card.body}
              </p>
              <div className="mt-4">
                <card.Visual />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
