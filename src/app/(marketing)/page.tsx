import Link from "next/link";
import { eq } from "drizzle-orm";
import { ArrowRight, Calculator, CheckCircle2, Compass, BookOpen, Rocket } from "lucide-react";
import { db } from "@/lib/db";
import { tracks, trackLessonMappings, lessons } from "@/lib/db/schema";
import { HeroDemo } from "@/components/marketing/HeroDemo";
import { MarketingNav } from "@/components/marketing/MarketingNav";
import { StatsBand } from "@/components/marketing/StatsBand";
import { BentoFeatures } from "@/components/marketing/BentoFeatures";
import { WorkspaceShowcase } from "@/components/marketing/WorkspaceShowcase";
import { TrackPicker } from "@/components/marketing/TrackPicker";
import { ValueGrid } from "@/components/marketing/ValueGrid";
import { FeatureShowcase } from "@/components/marketing/FeatureShowcase";
import { FAQSection } from "@/components/marketing/FAQSection";
import { TestimonialsPreview } from "@/components/marketing/TestimonialsPreview";
import { categoryIcon, CATEGORY_ORDER } from "@/lib/lessons/category-icon";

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

const TRUST_ITEMS = [
  "Gratis at oprette",
  "Intet kreditkort krævet",
  "Dansk gymnasiepensum",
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
      <MarketingNav />

      {/* Hero */}
      <section className="relative overflow-hidden border-b border-[var(--mkt-grid)]">
        <div className="mkt-grid-bg pointer-events-none absolute inset-0" />
        <div
          className="pointer-events-none absolute -top-24 -left-24 h-96 w-96 rounded-full blur-3xl"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--mkt-teal) 18%, transparent)",
          }}
        />
        <div
          className="pointer-events-none absolute top-1/3 -right-24 h-80 w-80 rounded-full blur-3xl"
          style={{
            backgroundColor:
              "color-mix(in srgb, var(--mkt-gold) 18%, transparent)",
          }}
        />

        {/* Sketched construction shapes — compass circle, set-square triangle,
            plus mark — echoing the coordinate-plane motif rather than
            decorating for its own sake. */}
        <svg
          className="pointer-events-none absolute top-10 right-[8%] hidden h-40 w-40 text-[var(--mkt-teal)] opacity-25 lg:block"
          viewBox="0 0 160 160"
          fill="none"
        >
          <circle cx="80" cy="80" r="60" stroke="currentColor" strokeWidth="2" strokeDasharray="6 8" />
          <path d="M80 20v16M80 124v16M20 80h16M124 80h16" stroke="currentColor" strokeWidth="2" />
        </svg>
        <svg
          className="pointer-events-none absolute bottom-14 left-[6%] hidden h-24 w-24 text-[var(--mkt-gold)] opacity-30 lg:block"
          viewBox="0 0 100 100"
          fill="none"
        >
          <path d="M10 85 L50 15 L90 85 Z" stroke="currentColor" strokeWidth="2.5" />
        </svg>
        <svg
          className="pointer-events-none absolute top-1/2 left-[2%] hidden h-10 w-10 -translate-y-1/2 text-[var(--mkt-ink)] opacity-20 xl:block"
          viewBox="0 0 40 40"
          fill="none"
        >
          <path d="M20 4v32M4 20h32" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
        </svg>

        <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-6 py-16 sm:py-20 lg:flex-row lg:items-start lg:gap-16">
          <div className="flex flex-col gap-7 lg:w-1/2">
            <h1 className="font-[family-name:var(--font-display)] text-5xl leading-[1.05] font-semibold tracking-tight sm:text-6xl lg:text-7xl">
              Matematik du <span className="text-[var(--mkt-teal)]">forstår</span>, ikke bare husker.
            </h1>
            <p className="max-w-[42ch] text-xl text-[var(--mkt-ink-soft)]">
              For 1.g, 2.g og 3.g på STX, HHX og HTX. Opstil, omskriv og
              beregn selv — få hjælp når du sidder fast, og vis hvad du kan
              uden den.
            </p>
            <div className="flex flex-wrap items-center gap-6">
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 rounded-sm bg-[var(--mkt-teal)] px-6 py-3.5 text-lg font-medium text-white transition-colors hover:bg-[var(--mkt-teal-dark)]"
              >
                Opret konto
                <ArrowRight size={18} />
              </Link>
              <a
                href="#demo"
                className="text-base font-medium text-[var(--mkt-ink)] underline decoration-[var(--mkt-grid)] decoration-2 underline-offset-4 transition-colors hover:decoration-[var(--mkt-teal)]"
              >
                Se hvordan det virker
              </a>
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-[var(--mkt-ink-soft)]">
              {TRUST_ITEMS.map((item) => (
                <span key={item} className="flex items-center gap-1.5">
                  <CheckCircle2 size={16} className="text-[var(--mkt-teal)]" />
                  {item}
                </span>
              ))}
            </div>

            <div className="mt-4 flex items-start gap-5 sm:gap-7">
              <div className="flex -rotate-3 flex-col items-center gap-1.5 rounded-full bg-[var(--mkt-white)] p-5 shadow-[0_8px_20px_rgba(22,35,63,0.1)]">
                <Compass size={20} className="text-[var(--mkt-teal)]" strokeWidth={1.75} />
                <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--mkt-teal)]">
                  {trackRows.length}
                </p>
                <p className="text-center text-[11px] leading-tight text-[var(--mkt-ink-soft)]">
                  spor
                </p>
              </div>
              <div className="flex translate-y-3 rotate-2 flex-col items-center gap-1.5 rounded-full bg-[var(--mkt-white)] p-5 shadow-[0_8px_20px_rgba(22,35,63,0.1)]">
                <BookOpen size={20} className="text-[var(--mkt-gold)]" strokeWidth={1.75} />
                <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--mkt-gold)]">
                  {uniqueLessons.length}
                </p>
                <p className="max-w-[7ch] text-center text-[11px] leading-tight text-[var(--mkt-ink-soft)]">
                  lektioner
                </p>
              </div>
              <div className="flex -rotate-1 flex-col items-center gap-1.5 rounded-full bg-[var(--mkt-white)] p-5 shadow-[0_8px_20px_rgba(22,35,63,0.1)]">
                <Calculator size={20} className="text-[var(--mkt-ink)]" strokeWidth={1.75} />
                <p className="font-[family-name:var(--font-display)] text-2xl font-semibold text-[var(--mkt-ink)]">
                  9
                </p>
                <p className="max-w-[7ch] text-center text-[11px] leading-tight text-[var(--mkt-ink-soft)]">
                  regne-maskiner
                </p>
              </div>
            </div>
          </div>

          <div className="relative lg:w-1/2">
            <HeroDemo />
            <div className="absolute -top-5 -right-3 hidden max-w-[13rem] -rotate-3 items-start gap-2 rounded-lg bg-[var(--mkt-white)] p-3 shadow-[0_8px_20px_rgba(22,35,63,0.12)] sm:flex">
              <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-[var(--mkt-teal)]" />
              <p className="text-xs text-[var(--mkt-ink-soft)]">
                Rettet matematisk — ikke kun mod ét facit
              </p>
            </div>
          </div>
        </div>
      </section>

      <StatsBand trackCount={trackRows.length} lessonCount={uniqueLessons.length} />

      <BentoFeatures />

      <WorkspaceShowcase />

      <ValueGrid />

      <TrackPicker tracks={trackRows} />

      {/* How it works */}
      <section id="how-it-works" className="border-t border-[var(--mkt-grid)]">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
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

      <div id="features">
        <FeatureShowcase />
      </div>

      {/* Available lessons */}
      {uniqueLessons.length > 0 && (
        <section id="opgaver" className="border-t border-[var(--mkt-grid)]">
          <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
            <h2 className="font-[family-name:var(--font-display)] text-3xl font-semibold">
              Det kan du øve lige nu
            </h2>
            <ul className="mt-8 flex flex-col divide-y divide-[var(--mkt-grid)] border-y border-[var(--mkt-grid)]">
              {uniqueLessons.map((l) => {
                const Icon = categoryIcon(l.category);
                return (
                  <li
                    key={l.lessonTitle}
                    className="flex items-center justify-between py-3"
                  >
                    <span className="flex items-center gap-3 font-medium">
                      <Icon
                        size={18}
                        className="text-[var(--mkt-ink-soft)]"
                        strokeWidth={1.75}
                      />
                      {l.lessonTitle}
                    </span>
                    <span className="text-sm text-[var(--mkt-ink-soft)]">
                      {l.category}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      <FAQSection />

      <TestimonialsPreview />

      {/* Final CTA */}
      <section className="border-t border-[var(--mkt-grid)] px-6 py-16 sm:py-20">
        <div
          className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl text-[var(--mkt-paper)]"
          style={{
            background:
              "linear-gradient(135deg, var(--mkt-ink) 0%, var(--mkt-teal-dark) 140%)",
          }}
        >
          <div className="mkt-grid-bg pointer-events-none absolute inset-0 opacity-60" />
          <div
            className="pointer-events-none absolute -top-20 right-10 h-72 w-72 rounded-full blur-3xl"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--mkt-teal) 35%, transparent)",
            }}
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-10 h-72 w-72 rounded-full blur-3xl"
            style={{
              backgroundColor:
                "color-mix(in srgb, var(--mkt-gold) 30%, transparent)",
            }}
          />

          <div className="relative flex flex-col items-center gap-6 px-6 py-16 text-center sm:py-20">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--mkt-gold)] text-[var(--mkt-ink)] shadow-lg">
              <Rocket size={26} />
            </span>
            <h2 className="font-[family-name:var(--font-display)] max-w-[20ch] text-4xl font-semibold sm:text-5xl">
              Kom i gang med din næste lektion.
            </h2>
            <p className="max-w-[48ch] text-[var(--mkt-paper)]/80">
              Opret en konto, vælg dit spor, og øv dig med opgaver der
              tilpasser sig dit niveau.
            </p>

            <form
              action="/signup"
              method="get"
              className="flex w-full max-w-md flex-col gap-3 rounded-xl bg-[var(--mkt-white)] p-4 text-left sm:flex-row sm:items-center"
            >
              <label className="flex-1 text-sm">
                <span className="mb-1 block text-[var(--mkt-ink-soft)]">
                  Vælg dit spor
                </span>
                <select
                  name="track"
                  defaultValue={trackRows[0]?.id ?? ""}
                  className="w-full rounded-md border border-[var(--mkt-grid)] bg-[var(--mkt-white)] px-3 py-2 text-[var(--mkt-ink)] focus:border-[var(--mkt-teal)] focus:outline-none"
                >
                  {trackRows.map((track) => (
                    <option key={track.id} value={track.id}>
                      {track.displayName}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-sm bg-[var(--mkt-gold)] px-5 py-3 font-medium whitespace-nowrap text-[var(--mkt-ink)] transition-colors hover:brightness-95"
              >
                Kom i gang gratis
                <ArrowRight size={18} />
              </button>
            </form>

            <a
              href="#demo"
              className="text-base font-medium text-[var(--mkt-paper)]/80 underline decoration-[var(--mkt-paper)]/30 decoration-2 underline-offset-4 transition-colors hover:text-[var(--mkt-paper)]"
            >
              Se hvordan det virker
            </a>

            <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-2 text-sm text-[var(--mkt-paper)]/70">
              {["Ingen binding", "Dansk gymnasiepensum", "Kom hurtigt i gang"].map(
                (item) => (
                  <span key={item} className="flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-[var(--mkt-gold)]" />
                    {item}
                  </span>
                ),
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="bg-[var(--mkt-ink)] px-6 py-12 text-sm text-[var(--mkt-paper)]/70">
        <div className="mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="font-[family-name:var(--font-display)] text-base font-semibold text-[var(--mkt-paper)]">
              LearnMath
            </span>
            <p className="mt-3 max-w-[32ch]">
              Interaktiv matematiklæring for gymnasiet — STX, HHX og HTX.
            </p>
          </div>

          <div>
            <p className="font-medium text-[var(--mkt-paper)]">Emner</p>
            <ul className="mt-3 flex flex-col gap-2">
              {CATEGORY_ORDER.slice(1, 7).map((category) => (
                <li key={category}>{category}</li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-medium text-[var(--mkt-paper)]">Spor</p>
            <ul className="mt-3 flex flex-col gap-2">
              {trackRows.map((track) => (
                <li key={track.id}>
                  <Link
                    href={`/signup?track=${track.id}`}
                    className="transition-colors hover:text-[var(--mkt-paper)]"
                  >
                    {track.displayName}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="font-medium text-[var(--mkt-paper)]">Platformen</p>
            <ul className="mt-3 flex flex-col gap-2">
              <li>
                <a
                  href="#how-it-works"
                  className="transition-colors hover:text-[var(--mkt-paper)]"
                >
                  Sådan fungerer det
                </a>
              </li>
              <li>
                <a
                  href="#features"
                  className="transition-colors hover:text-[var(--mkt-paper)]"
                >
                  Funktioner
                </a>
              </li>
              <li>
                <Link
                  href="/signin"
                  className="transition-colors hover:text-[var(--mkt-paper)]"
                >
                  Log ind
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mx-auto mt-10 max-w-6xl border-t border-[var(--mkt-paper)]/15 pt-6">
          © {new Date().getFullYear()} LearnMath
        </div>
      </footer>
    </main>
  );
}
