import Link from "next/link";
import { eq } from "drizzle-orm";
import {
  Sparkles,
  BookOpen,
  Clock,
  ArrowRight,
  Variable,
  Compass,
  NotebookPen,
  Target,
  CircleCheck,
  TrendingUp,
} from "lucide-react";
import { db } from "@/lib/db";
import { users } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getLessonsOverview } from "@/lib/lessons/overview";
import { getStreak } from "@/lib/streaks/recompute";
import { ProgressRing } from "@/components/dashboard/ProgressRing";

const EXAM_READY_STATES = new Set(["demonstrated_independent", "retained"]);

export default async function DashboardPage() {
  const user = await requireUser();

  // Only trackId's presence matters here (drives the study-plan step 1
  // state) — its display name is already shown in the sidebar profile area.
  const [fullUser] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);

  const lessonsOverview = await getLessonsOverview(user.id);
  const streak = await getStreak(user.id);
  const now = new Date();

  const practisable = lessonsOverview.filter((l) => !l.hasWrittenPractice);
  const dueForReview = lessonsOverview.filter((l) => !!l.retainedCheckAt && l.retainedCheckAt <= now);
  const notStarted = practisable.filter((l) => l.state === "not_assessed");
  const nextUp = dueForReview[0] ?? notStarted[0] ?? practisable[0] ?? null;

  const hasStartedAny = lessonsOverview.some((l) => l.state !== "not_assessed");
  const readyCount = practisable.filter((l) => EXAM_READY_STATES.has(l.state)).length;
  const progressPercent = practisable.length > 0 ? Math.round((readyCount / practisable.length) * 100) : 0;

  const step1Done = !!fullUser?.trackId;
  const step2Done = hasStartedAny;
  const step3Active = readyCount > 0;

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-10">
      <p className="text-sm text-neutral-400">
        Dit læringsrum <span className="mx-1.5">›</span>{" "}
        <span className="text-neutral-600 dark:text-neutral-300">Overblik</span>
      </p>

      {/* Hero */}
      <div className="rounded-2xl bg-gradient-to-br from-brand-50 to-white p-8 dark:from-brand-900/20 dark:to-transparent">
        <p className="text-xs font-semibold tracking-wide text-brand-600 uppercase dark:text-brand-300">
          Lidt klogere, ét skridt ad gangen
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-neutral-900 dark:text-white">
          Velkommen til dit overblik, {user.name ?? user.email}.
        </h1>
        <p className="mt-2 max-w-lg text-neutral-600 dark:text-neutral-400">
          Her begynder din vej fra &ldquo;hvordan?&rdquo; til &ldquo;det kan jeg selv&rdquo;.
        </p>

        {nextUp && (
          <div className="mt-6 flex flex-col gap-6 rounded-xl bg-white p-6 shadow-sm ring-1 ring-neutral-200/70 sm:flex-row sm:items-center sm:justify-between dark:bg-neutral-900 dark:ring-neutral-800">
            <div className="flex flex-col gap-3">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-brand-200">
                <Sparkles size={13} /> Dit næste skridt
              </span>
              <h2 className="font-display text-xl font-bold text-neutral-900 dark:text-white">
                Gør matematikken til din egen.
              </h2>
              <p className="max-w-md text-sm text-neutral-600 dark:text-neutral-400">
                Start med {nextUp.titleDa.toLowerCase()}. Byg din løsning trin for trin, få hjælp
                undervejs, og prøv selv bagefter.
              </p>
              <Link
                href={`/lessons/${nextUp.id}/explore`}
                className="mt-1 inline-flex w-fit items-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-700"
              >
                Udforsk din første lektion <ArrowRight size={15} />
              </Link>
              <div className="flex items-center gap-4 text-xs text-neutral-500">
                <span className="inline-flex items-center gap-1.5">
                  <BookOpen size={13} /> {nextUp.titleDa}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock size={13} /> I dit eget tempo
                </span>
              </div>
            </div>

            <div className="hidden shrink-0 sm:block">
              <div className="w-44 -rotate-3 rounded-xl border border-neutral-200 bg-[#fdfcf7] p-4 shadow-md dark:border-neutral-700 dark:bg-neutral-800">
                <p className="text-[10px] font-semibold tracking-wide text-neutral-400 uppercase">
                  En ligning, din løsning
                </p>
                <div className="mt-2 flex flex-col gap-1 font-mono text-sm text-neutral-700 dark:text-neutral-300">
                  <span>3x + 7 = 22</span>
                  <span>3x = 15</span>
                  <span className="flex items-center gap-1.5 font-semibold text-neutral-900 dark:text-white">
                    x = 5
                    <CircleCheck size={14} className="text-emerald-500" />
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* A good place to start */}
      {nextUp && (
        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-display text-lg font-bold">Et godt sted at starte</h2>
            <Link href="/courses" className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
              Se mine kurser →
            </Link>
          </div>
          <Link
            href={`/lessons/${nextUp.id}`}
            className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5 hover:border-brand-200 dark:border-neutral-800 dark:bg-neutral-900"
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
              <Variable size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">
                {nextUp.category}
              </p>
              <p className="font-medium text-neutral-900 dark:text-white">{nextUp.titleDa}</p>
              <p className="mt-0.5 text-sm text-neutral-500">
                Byg din forståelse — og forklar, hvorfor din løsning holder.
              </p>
              <span className="mt-2 inline-block rounded-full bg-neutral-100 px-2.5 py-0.5 text-xs text-neutral-500 dark:bg-neutral-800">
                Komplet øvelektion
              </span>
            </div>
            <ArrowRight size={18} className="shrink-0 text-neutral-400" />
          </Link>
        </div>
      )}

      {/* Explore / Practise / Demonstrate */}
      <div>
        <h2 className="mb-3 font-display text-lg font-bold">Forstå. Øv. Vis, hvad du kan.</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              n: "01",
              icon: Compass,
              box: "bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300",
              title: "Udforsk",
              body: "Forstå idéen med forklaringer og sammenhængende grafer.",
            },
            {
              n: "02",
              icon: NotebookPen,
              box: "bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300",
              title: "Øv dig",
              body: "Skriv dine egne mellemregninger. Få et hint, når du har brug for det.",
            },
            {
              n: "03",
              icon: Target,
              box: "bg-fuchsia-50 text-fuchsia-600 dark:bg-fuchsia-950 dark:text-fuchsia-300",
              title: "Vis selv",
              body: "Løs en ny opgave uden hjælp, og gør din viden til din egen.",
            },
          ].map((m) => (
            <div key={m.n} className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex items-start justify-between">
                <span className={`flex h-10 w-10 items-center justify-center rounded-lg ${m.box}`}>
                  <m.icon size={18} />
                </span>
                <span className="font-mono text-xs text-neutral-300 dark:text-neutral-700">{m.n}</span>
              </div>
              <p className="mt-3 font-medium text-neutral-900 dark:text-white">{m.title}</p>
              <p className="mt-1 text-sm text-neutral-500">{m.body}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Study plan + progress */}
      <div className="grid gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 bg-white p-6 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-center gap-2">
            <Target size={17} className="text-brand-600 dark:text-brand-300" />
            <h2 className="font-display font-bold">Din studieplan</h2>
          </div>
          <p className="mt-1 text-sm text-neutral-500">En overskuelig start, i dit tempo.</p>

          <ol className="mt-5 flex flex-col gap-5">
            <li className="flex gap-3">
              <StepMarker done={step1Done} n={1} />
              <div>
                <p className="text-sm font-semibold">Find dit udgangspunkt</p>
                <p className="text-sm text-neutral-500">Vælg uddannelse og niveau.</p>
                {!step1Done && (
                  <Link href="/settings" className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
                    Indstil din profil →
                  </Link>
                )}
              </div>
            </li>
            <li className="flex gap-3">
              <StepMarker done={step2Done} n={2} />
              <div>
                <p className="text-sm font-semibold">Tag fat på en ligning</p>
                <p className="text-sm text-neutral-500">Skriv, beregn, og kontrollér.</p>
                {!step2Done && nextUp && (
                  <Link href={`/lessons/${nextUp.id}`} className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
                    Gå til lektionen →
                  </Link>
                )}
              </div>
            </li>
            <li className="flex gap-3">
              <StepMarker done={step3Active} n={3} />
              <div>
                <p className="text-sm font-semibold">Vend tilbage og husk</p>
                <p className="text-sm text-neutral-500">
                  Din repetition planlægges efter en selvstændig løsning.
                </p>
              </div>
            </li>
          </ol>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-neutral-200 bg-white p-6 text-center dark:border-neutral-800 dark:bg-neutral-900">
          <div className="mb-1 flex items-center gap-2 self-start">
            <TrendingUp size={17} className="text-brand-600 dark:text-brand-300" />
            <h2 className="font-display font-bold">Din udvikling</h2>
          </div>

          <div className="relative my-4 flex items-center justify-center">
            <ProgressRing percent={progressPercent} />
            {progressPercent > 0 && (
              <span className="absolute font-display text-lg font-bold">{progressPercent}%</span>
            )}
          </div>

          {progressPercent > 0 ? (
            <>
              <p className="font-medium">
                {readyCount} af {practisable.length} emner vist selvstændigt
              </p>
              <Link href="/progress" className="mt-2 text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
                Se din udvikling →
              </Link>
            </>
          ) : (
            <>
              <p className="font-medium">Et nyt udgangspunkt</p>
              <p className="mt-1 max-w-[22ch] text-sm text-neutral-500">
                Løs din første opgave for at se din faglige udvikling her.
              </p>
              <Link href="/practice" className="mt-2 text-sm font-medium text-brand-600 hover:underline dark:text-brand-300">
                Se din udvikling →
              </Link>
            </>
          )}
        </div>
      </div>

      {streak && streak.currentStreak > 0 && (
        <p className="text-sm text-neutral-500">
          <span className="font-semibold text-neutral-700 dark:text-neutral-300">{streak.currentStreak}</span>{" "}
          {streak.currentStreak === 1 ? "dag i træk" : "dage i træk"}
          {streak.freezesAvailable > 0 &&
            ` · ${streak.freezesAvailable} ${streak.freezesAvailable === 1 ? "frysning" : "frysninger"} tilbage`}
        </p>
      )}

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 pt-4 text-xs text-neutral-400 dark:border-neutral-800">
        <span>Matematik, der giver mening.</span>
        <span>Udviklingsversion · Indhold afventer faglig gennemgang</span>
      </div>
    </div>
  );
}

function StepMarker({ done, n }: { done: boolean; n: number }) {
  if (done) {
    return (
      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-500 text-white">
        <CircleCheck size={14} />
      </span>
    );
  }
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-neutral-300 text-xs font-medium text-neutral-500 dark:border-neutral-700">
      {n}
    </span>
  );
}
