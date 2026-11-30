"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Flame,
  Trophy,
  CheckCircle2,
  XCircle,
  SkipForward,
  RotateCcw,
  PartyPopper,
  Inbox,
  Sigma,
  Delete,
  Bookmark,
  BookmarkCheck,
  SlidersHorizontal,
  GraduationCap,
  Sparkles,
  CheckCheck,
  PlayCircle,
  Compass,
} from "lucide-react";
import { TangentGraph, type TangentGraphHandle } from "./TangentGraph";
import { StepReveal } from "./StepReveal";
import { AiTutorPanel } from "./AiTutorPanel";
import { VideoOrPlaceholder } from "@/components/lessons/VideoOrPlaceholder";
import { formatQuadraticDisplay, formatNum } from "./mathFormat";
import { submitAnswer, skipQuestion } from "@/lib/practice/actions";
import type { ClientQuestion } from "@/lib/practice/service";
import { XP_PER_CORRECT_ANSWER } from "@/lib/xp/constants";

if (typeof window !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- same augmentation as MathWorkspace.tsx, required by TS's JSX intrinsic-element typing
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

type TangentQuestion = Extract<ClientQuestion, { activityType: "tangent_line" }>;

type AdvanceResult = {
  sessionCompleted: boolean;
  exhausted: boolean;
  correctCount: number;
  nextPracticeSessionQuestionId: string | null;
  nextQuestion: ClientQuestion | null;
};

const QUICK_SYMBOLS: { label: string; insert: string }[] = [
  { label: "x²", insert: "^2" },
  { label: "√x", insert: "\\sqrt{}" },
  { label: "f′(x)", insert: "f'(x)" },
  { label: "a/b", insert: "\\frac{}{}" },
  { label: "±", insert: "\\pm " },
  { label: "·", insert: "\\cdot " },
  { label: "π", insert: "\\pi" },
  { label: "x₀", insert: "x_0" },
];

export function OpgaveloeserRunner({
  mode,
  lessonId,
  lessonTitleDa,
  lessonCategory,
  lessonCatalogueCode,
  lessonVideoUrl,
  trackDisplayName,
  initialPracticeSessionQuestionId,
  initialQuestion,
  initialCorrectCount,
  targetCount,
  initialExhausted,
  initialCompleted,
  initialStreak,
  initialTotalXp,
  aiTutorAvailable,
}: {
  mode: "practise" | "demonstrate";
  lessonId: string;
  lessonTitleDa: string;
  lessonCategory: string;
  lessonCatalogueCode: string;
  lessonVideoUrl: string | null;
  trackDisplayName: string | null;
  initialPracticeSessionQuestionId: string | null;
  initialQuestion: TangentQuestion | null;
  initialCorrectCount: number;
  targetCount: number;
  initialExhausted: boolean;
  initialCompleted: boolean;
  initialStreak: number;
  initialTotalXp: number;
  aiTutorAvailable: boolean;
}) {
  const fieldRef = useRef<MathfieldElement>(null);
  const graphRef = useRef<TangentGraphHandle>(null);
  const [practiceSessionQuestionId, setPracticeSessionQuestionId] = useState(initialPracticeSessionQuestionId);
  const [question, setQuestion] = useState(initialQuestion);
  const [correctCount, setCorrectCount] = useState(initialCorrectCount);
  const [completed, setCompleted] = useState(initialCompleted);
  const [exhausted, setExhausted] = useState(initialExhausted);
  const [totalXp, setTotalXp] = useState(initialTotalXp);
  const [lastFeedback, setLastFeedback] = useState<{ isCorrect: boolean; detailDa: string } | null>(null);
  const [canRetry, setCanRetry] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAdvancing, setIsAdvancing] = useState(false);
  const [rightTab, setRightTab] = useState<"tutor" | "video">("tutor");
  // Purely a local UI toggle, exactly like the source mockup's own
  // bookmarkBtn — it doesn't persist anywhere. No bookmark system exists in
  // this app yet, so this stays decorative rather than claiming to save
  // anything real.
  const [saved, setSaved] = useState(false);

  function applyAdvance(res: AdvanceResult, awardedXp: number) {
    setCorrectCount(res.correctCount);
    setCanRetry(false);
    setTotalXp((prev) => prev + awardedXp);
    if (res.sessionCompleted) {
      setCompleted(true);
      setQuestion(null);
    } else if (res.exhausted) {
      setExhausted(true);
      setQuestion(null);
    } else {
      setPracticeSessionQuestionId(res.nextPracticeSessionQuestionId);
      setQuestion(res.nextQuestion as TangentQuestion | null);
    }
    fieldRef.current?.setValue("");
  }

  // Shared across submit AND skip/regenerate — without this, a slow submit
  // (the server round trip can take a second or more) left the other
  // buttons clickable, so a second click raced the first one's write and
  // hit the same question after it was already finalized server-side
  // ("Denne opgave er ikke længere aktiv").
  const isBusy = isSubmitting || isAdvancing;

  async function handleSubmit() {
    if (!practiceSessionQuestionId || isBusy) return;
    const latex = fieldRef.current?.getValue("latex")?.trim() ?? "";
    if (!latex) return;
    setIsSubmitting(true);
    try {
      const res = await submitAnswer({ practiceSessionQuestionId, stepNumber: 1, latex });

      if (res.canRetry) {
        setCanRetry(true);
        setLastFeedback({ isCorrect: false, detailDa: res.detailDa });
        setIsSubmitting(false);
        return;
      }

      const advance: AdvanceResult = {
        sessionCompleted: res.sessionCompleted,
        exhausted: res.exhausted,
        correctCount: res.correctCount,
        nextPracticeSessionQuestionId: res.nextPracticeSessionQuestionId,
        nextQuestion: res.nextQuestion,
      };
      setLastFeedback({ isCorrect: res.isCorrect, detailDa: res.detailDa });
      // Stays "busy" (button disabled) for the full visible feedback window
      // — practiceSessionQuestionId itself doesn't advance until this fires,
      // so clearing isSubmitting any earlier would let a second click
      // resubmit against the question this request just finalized.
      setTimeout(() => {
        setLastFeedback(null);
        applyAdvance(advance, res.isCorrect ? XP_PER_CORRECT_ANSWER : 0);
        setIsSubmitting(false);
      }, 1200);
    } catch (err) {
      setIsSubmitting(false);
      setLastFeedback({
        isCorrect: false,
        detailDa: err instanceof Error ? err.message : "Noget gik galt — prøv igen.",
      });
    }
  }

  async function handleSkipOrRegenerate() {
    if (!practiceSessionQuestionId || isBusy) return;
    setIsAdvancing(true);
    try {
      const res = await skipQuestion({ practiceSessionQuestionId });
      applyAdvance(res, 0);
    } catch (err) {
      setLastFeedback({
        isCorrect: false,
        detailDa: err instanceof Error ? err.message : "Noget gik galt — prøv igen.",
      });
    } finally {
      setIsAdvancing(false);
    }
  }

  function insertSymbol(snippet: string) {
    fieldRef.current?.insert(snippet);
    fieldRef.current?.focus();
  }

  if (completed) {
    return (
      <StatusScreen
        icon={<PartyPopper size={28} />}
        title={mode === "practise" ? "Godt gået!" : "Færdig!"}
        body={`Du svarede rigtigt på ${correctCount} af ${targetCount} opgaver.`}
        lessonId={lessonId}
      />
    );
  }

  if (exhausted || !question || !practiceSessionQuestionId) {
    return (
      <StatusScreen
        icon={<Inbox size={28} />}
        title="Ingen flere opgaver lige nu"
        body="Du har besvaret alle tilgængelige opgaver i denne omgang."
        lessonId={lessonId}
      />
    );
  }

  const { a, b, c, x0 } = question.config;
  const progressPercent = targetCount > 0 ? Math.min(100, Math.round((correctCount / targetCount) * 100)) : 0;
  const modeLabel = mode === "practise" ? "Øv dig" : "Vis hvad du kan";

  return (
    <div className="opgaveloeser -m-8 flex flex-col gap-6 p-6">
      <div className="flex items-center justify-between">
        <Link
          href={`/lessons/${lessonId}`}
          className="flex items-center gap-1.5 text-xs font-bold text-[var(--opg-on-surface-variant)] hover:text-[var(--opg-primary)]"
        >
          <ArrowLeft size={13} /> Tilbage til lektionen
        </Link>
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1.5 rounded-full border border-[var(--opg-outline-variant)]/40 bg-[var(--opg-surface-container-low)] px-3 py-1.5 text-xs font-bold text-[var(--opg-on-surface)]">
            <Flame size={16} className="text-[var(--opg-error-alert)]" /> {initialStreak} dage
          </span>
          <span className="flex items-center gap-1.5 rounded-full bg-[var(--opg-tertiary-fixed)] px-3 py-1.5 text-xs font-bold text-[var(--opg-on-tertiary-fixed)] shadow-sm">
            <Trophy size={16} /> {totalXp.toLocaleString("da-DK")} XP
          </span>
        </div>
      </div>

      <header className="relative flex flex-col gap-5 overflow-hidden rounded-2xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] p-5 shadow-sm md:flex-row md:items-center md:justify-between">
        <div className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full bg-[var(--opg-tertiary-fixed)]/30 blur-3xl" />
        <div className="z-10 flex max-w-2xl flex-col gap-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-full bg-[var(--opg-surface-container)] px-2.5 py-0.5 text-xs font-bold text-[var(--opg-primary)]">
              {trackDisplayName ?? "Gymnasiematematik"}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--opg-outline-variant)]" />
            <span className="text-xs font-semibold text-[var(--opg-on-surface-variant)]">
              {lessonCategory} • {lessonTitleDa}
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[var(--opg-secondary-fixed)] px-2 py-0.5 text-xs font-bold text-[var(--opg-on-secondary-fixed)] shadow-xs">
              <Sparkles size={12} /> +{XP_PER_CORRECT_ANSWER} XP
            </span>
            <span className="flex items-center gap-1 rounded-full bg-[var(--opg-primary)]/10 px-2 py-0.5 text-xs font-bold text-[var(--opg-primary)]">
              <SlidersHorizontal size={12} /> Interaktiv øvelse
            </span>
          </div>
          <div className="mt-1 flex items-center gap-3">
            <span className="text-lg font-bold text-[var(--opg-on-surface)]">
              {modeLabel}: {correctCount} af {targetCount} rigtige
            </span>
            <span className="rounded bg-[var(--opg-secondary-fixed)]/40 px-2 py-0.5 text-sm font-bold text-[var(--opg-secondary)]">
              {progressPercent}% gennemført
            </span>
          </div>
          <div className="mt-1 h-2 w-full max-w-md overflow-hidden rounded-full bg-[var(--opg-surface-container)]">
            <div
              className="h-full rounded-full bg-[var(--opg-secondary)] transition-all duration-500 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
        <div className="z-10 flex flex-wrap items-center justify-end gap-2.5 self-stretch md:self-auto">
          <button
            type="button"
            onClick={() => setSaved((v) => !v)}
            className={`flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-all active:translate-y-0.5 ${
              saved
                ? "bg-[var(--opg-primary)]/10 text-[var(--opg-primary)]"
                : "bg-[var(--opg-surface-container)] text-[var(--opg-on-surface-variant)] hover:bg-[var(--opg-surface-container-high)]"
            }`}
          >
            {saved ? <BookmarkCheck size={16} /> : <Bookmark size={16} />} Gem
          </button>
          <button
            type="button"
            onClick={() => document.getElementById("graphCard")?.scrollIntoView({ behavior: "smooth" })}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--opg-surface-container)] px-3.5 py-2 text-xs font-medium text-[var(--opg-on-surface-variant)] transition-all hover:bg-[var(--opg-surface-container-high)] active:translate-y-0.5"
          >
            <Compass size={16} /> Interaktiv graf
          </button>
          {mode === "practise" && (
            <button
              type="button"
              onClick={handleSkipOrRegenerate}
              disabled={isBusy}
              className="flex items-center gap-1.5 rounded-xl bg-[var(--opg-surface-container-low)] px-3.5 py-2 text-xs font-medium text-[var(--opg-on-surface-variant)] transition-all hover:bg-[var(--opg-surface-container-high)] disabled:opacity-50"
            >
              <SkipForward size={16} /> Spring over
            </button>
          )}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
        <section className="flex flex-col gap-6 lg:col-span-7">
          <article className="flex flex-col gap-4 rounded-2xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] p-6 shadow-sm">
            <div className="flex items-center justify-between text-xs font-bold tracking-wide text-[var(--opg-on-surface-variant)] uppercase">
              <span className="rounded bg-[var(--opg-surface-container)] px-2.5 py-1">{lessonCatalogueCode} · Opgave</span>
              <span className="flex items-center gap-1 normal-case">
                <GraduationCap size={14} className="text-[var(--opg-primary)]" /> Eksamensstil opgave
              </span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--opg-on-surface)]">Bestem tangentens ligning</h1>
            <p className="leading-relaxed text-[var(--opg-on-surface-variant)]">{question.promptDa}</p>
            <div className="flex flex-col items-start justify-between gap-3 rounded-xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-low)] p-4 md:flex-row md:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--opg-primary-fixed)] font-bold text-[var(--opg-on-primary-fixed)]">
                  f
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-[var(--opg-on-surface-variant)]">Aktuel forskrift &amp; punkt:</span>
                  <span className="font-mono text-lg font-bold tracking-wide text-[var(--opg-on-surface)]">
                    f(x) = {formatQuadraticDisplay(a, b, c)}, &nbsp; x₀ = {formatNum(x0)}
                  </span>
                </div>
              </div>
              <span className="flex items-center gap-1 rounded bg-[var(--opg-surface-container)] px-2.5 py-1 text-xs font-bold text-[var(--opg-on-surface)]">
                <CheckCheck size={14} className="text-[var(--opg-secondary)]" /> {modeLabel}
              </span>
            </div>
          </article>

          <article id="graphCard" className="flex flex-col gap-4 rounded-2xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--opg-primary)]/10 text-[var(--opg-primary)]">
                  <Compass size={18} />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-lg font-bold text-[var(--opg-on-surface)]">Interaktiv Grafisk Visualisering</h2>
                    <span className="rounded-full bg-[var(--opg-secondary-fixed)] px-2 py-0.5 text-xs font-bold text-[var(--opg-on-secondary-fixed)]">
                      Dynamisk tangent
                    </span>
                  </div>
                  <p className="text-xs text-[var(--opg-on-surface-variant)]">
                    Se tangenten og hældningen a = f&apos;(x₀) ændre sig i takt med røringspunktet P
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => graphRef.current?.reset()}
                className="flex items-center gap-1.5 rounded-xl bg-[var(--opg-surface-container-low)] px-3 py-1.5 text-xs font-semibold text-[var(--opg-on-surface)] transition-all hover:bg-[var(--opg-surface-container-high)] active:translate-y-0.5"
              >
                <RotateCcw size={14} /> Nulstil til x₀ = {formatNum(x0)}
              </button>
            </div>
            <TangentGraph ref={graphRef} key={question.id} a={a} b={b} c={c} x0={x0} />
          </article>

          <article className="flex flex-col gap-4 rounded-2xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--opg-on-surface)]">
                <Sigma size={18} className="text-[var(--opg-primary)]" /> Dit endelige resultat
              </h2>
              <span className="text-xs text-[var(--opg-on-surface-variant)]">Skriv på formen y = ax + b</span>
            </div>

            <div className="flex items-center gap-2 rounded-2xl border border-[var(--opg-outline-variant)]/30 bg-[var(--opg-surface-warm)] p-2 shadow-inner">
              <span className="rounded-xl bg-[var(--opg-surface-container)] px-4 py-2.5 font-bold text-[var(--opg-primary)] select-none">
                y =
              </span>
              <math-field
                key={question.id}
                ref={fieldRef}
                // MathLive upgrades this custom element client-side only,
                // setting contenteditable/tabindex itself post-hydration —
                // an unavoidable, known-safe SSR/client attribute mismatch
                // on this one node (see MathWorkspace.tsx for the same fix).
                suppressHydrationWarning
                className="flex-1 bg-transparent px-2 py-1 text-xl font-bold text-[var(--opg-on-surface)] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => fieldRef.current?.setValue("")}
                className="rounded-lg p-2 text-[var(--opg-on-surface-variant)] transition-colors hover:bg-[var(--opg-surface-container)] hover:text-[var(--opg-error-alert)]"
                title="Ryd felt"
              >
                <Delete size={18} />
              </button>
            </div>

            {lastFeedback && (
              <p
                className={`flex items-center gap-1.5 pl-1 text-sm font-bold ${
                  lastFeedback.isCorrect ? "text-[var(--opg-secondary)]" : "text-[var(--opg-error-alert)]"
                }`}
              >
                {lastFeedback.isCorrect ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                {lastFeedback.detailDa}
              </p>
            )}

            {mode === "practise" && canRetry && (
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-[var(--opg-error-alert)]/30 bg-[var(--opg-error-alert)]/10 p-3 text-sm">
                <p className="flex items-center gap-1.5 font-semibold text-[var(--opg-error-alert)]">
                  <RotateCcw size={14} /> Ret dit svar ovenfor, og tjek igen.
                </p>
              </div>
            )}

            <div className="flex flex-col gap-2">
              <span className="text-xs font-bold tracking-wider text-[var(--opg-on-surface-variant)] uppercase">
                Hurtigtaster &amp; symboler
              </span>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
                {QUICK_SYMBOLS.map((sym) => (
                  <button
                    key={sym.label}
                    type="button"
                    onClick={() => insertSymbol(sym.insert)}
                    className="rounded-xl bg-[var(--opg-surface-container)] px-1 py-2 text-sm font-bold text-[var(--opg-on-surface)] transition-all hover:bg-[var(--opg-surface-container-high)] active:translate-y-0.5"
                  >
                    {sym.label}
                  </button>
                ))}
              </div>
            </div>

            <StepReveal a={a} b={b} c={c} x0={x0} />

            <div className="flex flex-col items-center justify-between gap-3 pt-1 sm:flex-row">
              {mode === "practise" ? (
                <button
                  type="button"
                  onClick={handleSkipOrRegenerate}
                  disabled={isBusy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--opg-outline-variant)]/30 bg-[var(--opg-surface-container-low)] px-4 py-2.5 text-sm font-semibold text-[var(--opg-on-surface)] transition-all hover:bg-[var(--opg-surface-container-high)] disabled:opacity-50 sm:w-auto"
                >
                  <SkipForward size={16} /> Generer ny opgavevariant
                </button>
              ) : (
                <span />
              )}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isBusy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--opg-primary-container)] px-8 py-3 text-sm font-bold tracking-wide text-[var(--opg-on-primary)] shadow-md transition-all hover:opacity-95 disabled:opacity-60 sm:w-auto"
              >
                Tjek svar →
              </button>
            </div>
          </article>
        </section>

        <aside className="flex flex-col gap-6 lg:col-span-5">
          <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] shadow-sm">
            <div className="m-3 flex items-center justify-between gap-1.5 rounded-xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-low)] p-1.5">
              <button
                type="button"
                onClick={() => setRightTab("tutor")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-bold transition-all ${
                  rightTab === "tutor"
                    ? "bg-[var(--opg-surface-container-lowest)] text-[var(--opg-primary)] shadow-sm"
                    : "text-[var(--opg-on-surface-variant)]"
                }`}
              >
                <Sparkles size={16} /> Personlig Tutor AI
              </button>
              <button
                type="button"
                onClick={() => setRightTab("video")}
                className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2 text-sm font-bold transition-all ${
                  rightTab === "video"
                    ? "bg-[var(--opg-surface-container-lowest)] text-[var(--opg-primary)] shadow-sm"
                    : "text-[var(--opg-on-surface-variant)]"
                }`}
              >
                <PlayCircle size={16} /> Videolektion
              </button>
            </div>

            {rightTab === "tutor" ? (
              mode === "practise" && aiTutorAvailable && practiceSessionQuestionId ? (
                <div className="px-3 pb-3">
                  <AiTutorPanel practiceSessionQuestionId={practiceSessionQuestionId} />
                </div>
              ) : (
                <p className="px-6 pb-5 text-sm text-[var(--opg-on-surface-variant)]">
                  {mode === "demonstrate"
                    ? "AI-tutoren er kun tilgængelig i øvetilstand — her løser du opgaven på egen hånd."
                    : "AI-tutoren er ikke konfigureret i dette miljø."}
                </p>
              )
            ) : (
              <div className="px-4 pb-4">
                <VideoOrPlaceholder videoUrl={lessonVideoUrl} titleDa={lessonTitleDa} />
              </div>
            )}
          </article>

          <article className="flex flex-col gap-3.5 rounded-2xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-lowest)] p-5 shadow-sm">
            <h2 className="flex items-center gap-2 text-lg font-bold text-[var(--opg-on-surface)]">
              <Sigma size={18} className="text-[var(--opg-primary)]" /> Hurtig formeloversigt
            </h2>
            <div className="flex flex-col gap-1 rounded-xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-low)] p-3">
              <span className="text-xs font-bold text-[var(--opg-on-surface-variant)]">Tangentligningen:</span>
              <div className="font-mono text-lg font-bold text-[var(--opg-primary)]">y = a · (x − x₀) + y₀</div>
              <span className="text-xs text-[var(--opg-on-surface-variant)]">
                hvor <strong className="text-[var(--opg-on-surface)]">a = f&apos;(x₀)</strong> og{" "}
                <strong className="text-[var(--opg-on-surface)]">y₀ = f(x₀)</strong>
              </span>
            </div>
            <div className="flex flex-col gap-1 rounded-xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-low)] p-3">
              <span className="text-xs font-bold text-[var(--opg-on-surface-variant)]">Standard differentialkvotient:</span>
              <div className="font-mono text-lg font-bold text-[var(--opg-on-surface)]">(a · xⁿ)′ = n · a · xⁿ⁻¹</div>
              <span className="text-xs text-[var(--opg-on-surface-variant)]">
                Konstanter forsvinder: <strong className="text-[var(--opg-on-surface)]">(k)&apos; = 0</strong>
              </span>
            </div>
          </article>

          <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-container-low)] p-4">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--opg-trustpilot-green)] text-white">
              <GraduationCap size={16} />
            </div>
            <span className="text-xs font-semibold text-[var(--opg-on-surface-variant)]">
              Følger UVM-læreplanen for {lessonCategory} i {trackDisplayName ?? "din uddannelse"}.
            </span>
          </div>
        </aside>
      </div>
    </div>
  );
}

function StatusScreen({
  icon,
  title,
  body,
  lessonId,
}: {
  icon: React.ReactNode;
  title: string;
  body: string;
  lessonId: string;
}) {
  return (
    <div className="opgaveloeser -m-8 flex min-h-[60vh] flex-col items-center justify-center gap-4 p-6 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--opg-primary-fixed)] text-[var(--opg-on-primary-fixed)]">
        {icon}
      </span>
      <div>
        <h2 className="text-xl font-bold text-[var(--opg-on-surface)]">{title}</h2>
        <p className="mt-1 text-[var(--opg-on-surface-variant)]">{body}</p>
      </div>
      <Link
        href={`/lessons/${lessonId}`}
        className="mt-2 flex items-center gap-1.5 rounded-xl border border-[var(--opg-outline-variant)]/40 px-4 py-2.5 text-sm font-semibold text-[var(--opg-on-surface)] hover:bg-[var(--opg-surface-container-low)]"
      >
        <ArrowLeft size={15} /> Tilbage til lektionen
      </Link>
    </div>
  );
}
