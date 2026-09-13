import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tracks, trackLessonMappings, lessons } from "@/lib/db/schema";
import { HeroDemo } from "@/components/marketing/HeroDemo";

const STEPS = [
  {
    title: "Vælg dit spor",
    body: "STX, HHX eller HTX, C, B eller A — du ser kun det, der er relevant for dig.",
  },
  {
    title: "Forstå metoden",
    body: "En kort forklaring og et løst eksempel, der viser hvorfor — ikke kun hvordan.",
  },
  {
    title: "Øv dig med rigtig matematik",
    body: "Du opstiller, omskriver og beregner selv — svarer du forkert, får du en ny opgave, der tester det samme.",
  },
  {
    title: "Vis hvad du kan selvstændigt",
    body: "Friske opgaver uden hjælpemidler, så systemet ved med sikkerhed hvad du mestrer.",
  },
] as const;

export default async function HomePage() {
  const trackRows = await db.select().from(tracks).orderBy(tracks.displayName);

  const lessonRows = await db
    .select({
      lessonTitle: lessons.titleDa,
      category: lessons.category,
    })
    .from(trackLessonMappings)
    .innerJoin(lessons, eq(trackLessonMappings.lessonId, lessons.id))
    .where(eq(trackLessonMappings.publicationStatus, "published"));

  const uniqueLessons = Array.from(
    new Map(lessonRows.map((l) => [l.lessonTitle, l])).values(),
  );

  return (
    <main className="marketing min-h-screen bg-[var(--mkt-paper)] text-[var(--mkt-ink)]">
      {/* Hero */}
      <section className="mx-auto flex max-w-6xl flex-col gap-10 px-6 py-16 sm:py-24 lg:flex-row lg:items-center lg:gap-16">
        <div className="flex flex-col gap-6 lg:w-1/2">
          <h1 className="font-[family-name:var(--font-display)] text-4xl leading-[1.1] font-medium tracking-tight sm:text-5xl">
            Matematik du forstår, ikke bare husker.
          </h1>
          <p className="max-w-[42ch] text-lg text-[var(--mkt-ink-soft)]">
            For 1.g, 2.g og 3.g på STX, HHX og HTX. Opstil, omskriv og beregn
            selv — få hjælp når du sidder fast, og vis hvad du kan uden den.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link
              href="/signup"
              className="rounded-sm bg-[var(--mkt-teal)] px-5 py-3 font-medium text-white transition-colors hover:bg-[var(--mkt-teal-dark)]"
            >
              Opret konto
            </Link>
            <Link
              href="/signin"
              className="rounded-sm border border-[var(--mkt-grid)] px-5 py-3 font-medium text-[var(--mkt-ink)] transition-colors hover:border-[var(--mkt-ink-soft)]"
            >
              Log ind
            </Link>
          </div>
        </div>

        <div className="lg:w-1/2">
          <HeroDemo />
        </div>
      </section>

      {/* How it works */}
      <section className="border-t border-[var(--mkt-grid)]">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium">
            Sådan fungerer det
          </h2>

          <div className="mt-10 grid gap-x-10 gap-y-10 sm:grid-cols-2">
            {STEPS.map((step, i) => (
              <div key={step.title} className="flex gap-4">
                <span className="font-[family-name:var(--font-display)] text-3xl font-medium text-[var(--mkt-teal)]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-medium">{step.title}</h3>
                  <p className="mt-1 max-w-[38ch] text-sm text-[var(--mkt-ink-soft)]">
                    {step.body}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Track picker */}
      <section className="border-t border-[var(--mkt-grid)]">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium">
            Find dit spor
          </h2>
          <p className="mt-2 max-w-[52ch] text-[var(--mkt-ink-soft)]">
            Programme og niveau er ikke det samme som dit årgang — vælg
            begge, så du får det rigtige indhold.
          </p>

          <div className="mt-10 flex flex-wrap gap-3 border-t border-[var(--mkt-grid)] pt-6">
            {trackRows.map((track) => (
              <Link
                key={track.id}
                href={`/signup?track=${track.id}`}
                className="rounded-sm border border-[var(--mkt-grid)] px-4 py-2 text-sm font-medium transition-colors hover:border-[var(--mkt-teal)] hover:text-[var(--mkt-teal)]"
              >
                {track.displayName}
              </Link>
            ))}
            {trackRows.length === 0 && (
              <p className="text-sm text-[var(--mkt-ink-soft)]">
                Sporene bliver tilføjet snart.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Available lessons */}
      {uniqueLessons.length > 0 && (
        <section className="border-t border-[var(--mkt-grid)]">
          <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium">
              Det kan du øve lige nu
            </h2>
            <ul className="mt-8 flex flex-col divide-y divide-[var(--mkt-grid)] border-y border-[var(--mkt-grid)]">
              {uniqueLessons.map((l) => (
                <li key={l.lessonTitle} className="flex items-center justify-between py-3">
                  <span className="font-medium">{l.lessonTitle}</span>
                  <span className="text-sm text-[var(--mkt-ink-soft)]">{l.category}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Exam prep features */}
      <section className="border-t border-[var(--mkt-grid)]">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium">
            Klar til eksamen
          </h2>

          <div className="mt-10 grid gap-10 sm:grid-cols-3">
            <div>
              <h3 className="font-medium">Dine noter, samlet ét sted</h3>
              <p className="mt-2 text-sm text-[var(--mkt-ink-soft)]">
                Noter fra hver lektion følger med, når du øver dig, og kan
                udskrives op til eksamen.
              </p>
            </div>
            <div>
              <h3 className="font-medium">Ni regnemaskiner, trin for trin</h3>
              <p className="mt-2 text-sm text-[var(--mkt-ink-soft)]">
                Fra Pythagoras til statistik — hver beregning viser hele
                udregningen, ikke kun svaret.
              </p>
            </div>
            <div>
              <h3 className="font-medium">Se hvor du står</h3>
              <p className="mt-2 text-sm text-[var(--mkt-ink-soft)]">
                Vi viser hvilke emner du har vist selvstændigt, hvilke du
                stadig øver med støtte, og hvilke der endnu ikke er vurderet.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="border-t border-[var(--mkt-grid)]">
        <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-6 py-16 sm:py-20">
          <h2 className="font-[family-name:var(--font-display)] max-w-[24ch] text-2xl font-medium">
            Kom i gang med din næste lektion.
          </h2>
          <Link
            href="/signup"
            className="rounded-sm bg-[var(--mkt-teal)] px-5 py-3 font-medium text-white transition-colors hover:bg-[var(--mkt-teal-dark)]"
          >
            Opret konto
          </Link>
        </div>
      </section>

      <footer className="border-t border-[var(--mkt-grid)] px-6 py-8 text-sm text-[var(--mkt-ink-soft)]">
        <div className="mx-auto max-w-6xl">LearnMath</div>
      </footer>
    </main>
  );
}
