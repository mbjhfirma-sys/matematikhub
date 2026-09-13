import Link from "next/link";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { gradeLevels, topics, subjects, lessons } from "@/lib/db/schema";
import { HeroDemo } from "@/components/marketing/HeroDemo";

const STEPS = [
  {
    title: "Vælg dit klassetrin",
    body: "Fra 0. klasse til 3.g — du ser kun det, der er relevant for dig.",
  },
  {
    title: "Se videoen og skriv dine noter",
    body: "Dine noter følger med, så du kan slå op i dem senere — også til quizzen.",
  },
  {
    title: "Tag quizzen",
    body: "Svarer du forkert, får du en ny opgave — ikke den samme igen. Kvizzen er først færdig, når du har svaret rigtigt på det hele.",
  },
  {
    title: "Følg din eksamensparathed",
    body: "Se præcis hvilke emner du er sikker i, og hvilke der trænger til mere øvelse.",
  },
] as const;

export default async function HomePage() {
  const grades = await db
    .select()
    .from(gradeLevels)
    .orderBy(gradeLevels.sortOrder);

  const topicRows = await db
    .select({
      topicTitle: topics.titleDa,
      gradeTitle: gradeLevels.displayNameDa,
      gradeSortOrder: gradeLevels.sortOrder,
      subjectTitle: subjects.displayNameDa,
    })
    .from(topics)
    .innerJoin(gradeLevels, eq(topics.gradeLevelId, gradeLevels.id))
    .innerJoin(subjects, eq(topics.subjectId, subjects.id))
    .innerJoin(lessons, eq(lessons.topicId, topics.id))
    .orderBy(gradeLevels.sortOrder);

  const uniqueTopics = Array.from(
    new Map(topicRows.map((t) => [t.topicTitle + t.gradeTitle, t])).values(),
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
            Se en kort video, skriv dine noter, og løs opgaver der tilpasser
            sig, indtil du er klar til eksamen.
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

      {/* Grade-level picker, styled as a number line */}
      <section className="border-t border-[var(--mkt-grid)]">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
          <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium">
            Find dit klassetrin
          </h2>
          <p className="mt-2 max-w-[52ch] text-[var(--mkt-ink-soft)]">
            Fra børnehaveklasse til 3.g — vælg dit klassetrin for at oprette
            en konto tilpasset dig.
          </p>

          <div className="mt-10 flex flex-wrap border-t border-[var(--mkt-grid)] pt-6">
            {grades.map((grade) => (
              <Link
                key={grade.id}
                href={`/signup?grade=${grade.key}`}
                className="group flex flex-col items-center gap-2 px-4 py-2 first:pl-0"
              >
                <span className="h-3 w-px bg-[var(--mkt-grid)] transition-colors group-hover:bg-[var(--mkt-teal)]" />
                <span className="text-sm text-[var(--mkt-ink-soft)] transition-colors group-hover:text-[var(--mkt-teal)]">
                  {grade.displayNameDa}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Available topics */}
      {uniqueTopics.length > 0 && (
        <section className="border-t border-[var(--mkt-grid)]">
          <div className="mx-auto max-w-6xl px-6 py-16 sm:py-20">
            <h2 className="font-[family-name:var(--font-display)] text-2xl font-medium">
              Det kan du øve lige nu
            </h2>
            <ul className="mt-8 flex flex-col divide-y divide-[var(--mkt-grid)] border-y border-[var(--mkt-grid)]">
              {uniqueTopics.map((t) => (
                <li
                  key={t.topicTitle + t.gradeTitle}
                  className="flex items-center justify-between py-3"
                >
                  <span className="font-medium">{t.topicTitle}</span>
                  <span className="text-sm text-[var(--mkt-ink-soft)]">
                    {t.subjectTitle} · {t.gradeTitle}
                  </span>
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
                Noter fra hver video følger med til quizzen og kan udskrives
                op til eksamen.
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
                En eksamensparathedsscore, der viser præcis hvilke emner du
                mestrer, og hvilke der mangler mere øvelse.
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
        <div className="mx-auto max-w-6xl">MatematikHub</div>
      </footer>
    </main>
  );
}
