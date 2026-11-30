"use client";

import { useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  ArrowLeft,
  CircleCheck,
  XCircle,
  RotateCcw,
  SkipForward,
  PartyPopper,
  Inbox,
} from "lucide-react";
import type { ValidationResult } from "@/components/workspace/MathWorkspace";

// mathlive's SSR bundle doesn't export MathfieldElement — a plain static
// import of a component that imports mathlive can crash the *entire app's*
// server render, not just this page (confirmed directly: fixing the same
// issue in the Lessons system's equivalent components took down "/",
// "/signup" and "/signin" until they were made client-only too).
const MathWorkspace = dynamic(() => import("@/components/workspace/MathWorkspace").then((m) => m.MathWorkspace), {
  ssr: false,
});
import { ModellingTaskWorkspace } from "@/components/workspace/ModellingTaskWorkspace";
import { HintPanel } from "@/components/hints/HintPanel";
import { checkStep, submitAnswer, skipQuestion, submitModellingAnswer } from "@/lib/practice/actions";
import { explainStep } from "@/lib/practice/ai-explain";
import type { ClientQuestion } from "@/lib/practice/service";
import { IconBox } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

type AdvanceResult = {
  sessionCompleted: boolean;
  exhausted: boolean;
  correctCount: number;
  nextPracticeSessionQuestionId: string | null;
  nextQuestion: ClientQuestion | null;
};

export function PracticeRunner({
  mode,
  lessonId,
  initialPracticeSessionQuestionId,
  initialQuestion,
  initialCorrectCount,
  targetCount,
  initialExhausted,
  initialCompleted,
  aiExplainAvailable = false,
}: {
  mode: "practise" | "demonstrate";
  lessonId: string;
  initialPracticeSessionQuestionId: string | null;
  initialQuestion: ClientQuestion | null;
  initialCorrectCount: number;
  targetCount: number;
  initialExhausted: boolean;
  initialCompleted: boolean;
  aiExplainAvailable?: boolean;
}) {
  const [practiceSessionQuestionId, setPracticeSessionQuestionId] = useState(
    initialPracticeSessionQuestionId,
  );
  const [question, setQuestion] = useState(initialQuestion);
  const [correctCount, setCorrectCount] = useState(initialCorrectCount);
  const [completed, setCompleted] = useState(initialCompleted);
  const [exhausted, setExhausted] = useState(initialExhausted);
  const [lastFeedback, setLastFeedback] = useState<{ isCorrect: boolean } | null>(null);
  // Mistake Clinic: true while a wrong Practise answer is waiting on the
  // student to revise the same question, rather than having already moved on.
  const [canRetry, setCanRetry] = useState(false);
  const [isSkipping, setIsSkipping] = useState(false);
  const [suggestedHintTier, setSuggestedHintTier] = useState<"concept" | "next_step" | null>(null);

  function applyAdvance(res: AdvanceResult) {
    setCorrectCount(res.correctCount);
    setCanRetry(false);
    setSuggestedHintTier(null);
    if (res.sessionCompleted) {
      setCompleted(true);
      setQuestion(null);
    } else if (res.exhausted) {
      setExhausted(true);
      setQuestion(null);
    } else {
      setPracticeSessionQuestionId(res.nextPracticeSessionQuestionId);
      setQuestion(res.nextQuestion);
    }
  }

  async function handleCheckStep(latex: string, stepNumber: number) {
    if (!practiceSessionQuestionId) throw new Error("Ingen aktiv opgave.");
    return checkStep({ practiceSessionQuestionId, stepNumber, latex });
  }

  async function handleSubmit(
    latex: string,
    stepNumber: number,
  ): Promise<{ validationResult: ValidationResult; detailDa: string; canRetry: boolean }> {
    if (!practiceSessionQuestionId) throw new Error("Ingen aktiv opgave.");
    const res = await submitAnswer({ practiceSessionQuestionId, stepNumber, latex });

    if (res.canRetry) {
      setCanRetry(true);
      setSuggestedHintTier(res.suggestedHintTier);
      setLastFeedback(null);
      return { validationResult: res.validationResult, detailDa: res.detailDa, canRetry: true };
    }

    // Destructured up front: TS's property-narrowing on `res.canRetry` above
    // doesn't survive into the setTimeout closure below, so pull out exactly
    // the (already-narrowed-here) fields the closure needs as plain locals.
    const advance: AdvanceResult = {
      sessionCompleted: res.sessionCompleted,
      exhausted: res.exhausted,
      correctCount: res.correctCount,
      nextPracticeSessionQuestionId: res.nextPracticeSessionQuestionId,
      nextQuestion: res.nextQuestion,
    };

    setLastFeedback({ isCorrect: res.isCorrect });
    setTimeout(() => {
      setLastFeedback(null);
      applyAdvance(advance);
    }, 1200);

    return { validationResult: res.validationResult, detailDa: res.detailDa, canRetry: false };
  }

  async function handleSubmitModelling(ratePercentRaw: string, predictedValueRaw: string, isGrowth: boolean | null) {
    if (!practiceSessionQuestionId) throw new Error("Ingen aktiv opgave.");
    const res = await submitModellingAnswer({
      practiceSessionQuestionId,
      ratePercentRaw,
      predictedValueRaw,
      isGrowth,
    });

    if (res.canRetry) {
      setCanRetry(true);
      setSuggestedHintTier(res.suggestedHintTier);
      setLastFeedback(null);
      return { validationResult: res.validationResult, detailDa: res.detailDa, fieldResults: res.fieldResults, canRetry: true };
    }

    const advance: AdvanceResult = {
      sessionCompleted: res.sessionCompleted,
      exhausted: res.exhausted,
      correctCount: res.correctCount,
      nextPracticeSessionQuestionId: res.nextPracticeSessionQuestionId,
      nextQuestion: res.nextQuestion,
    };

    setLastFeedback({ isCorrect: res.isCorrect });
    setTimeout(() => {
      setLastFeedback(null);
      applyAdvance(advance);
    }, 1200);

    return { validationResult: res.validationResult, detailDa: res.detailDa, fieldResults: res.fieldResults, canRetry: false };
  }

  async function handleExplainStep(latex: string) {
    if (!practiceSessionQuestionId) return { explanation: null };
    const res = await explainStep({ practiceSessionQuestionId, latex });
    return res;
  }

  async function handleSkip() {
    if (!practiceSessionQuestionId) return;
    setIsSkipping(true);
    const res = await skipQuestion({ practiceSessionQuestionId });
    applyAdvance(res);
    setIsSkipping(false);
  }

  const modeLabel = mode === "practise" ? "Øv dig" : "Vis hvad du kan";

  if (completed) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center gap-4 py-12 text-center">
        <IconBox icon={PartyPopper} tone="emerald" size={56} />
        <div>
          <h2 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">
            {mode === "practise" ? "Godt gået!" : "Færdig!"}
          </h2>
          <p className="mt-1 text-neutral-500">
            Du svarede rigtigt på {correctCount} af {targetCount} opgaver.
          </p>
        </div>
        <Link href={`/lessons/${lessonId}`}>
          <Button variant="secondary">
            <ArrowLeft size={15} /> Tilbage til lektionen
          </Button>
        </Link>
      </div>
    );
  }

  if (exhausted || !question || !practiceSessionQuestionId) {
    return (
      <EmptyState
        icon={Inbox}
        title="Ingen flere opgaver lige nu"
        body="Du har besvaret alle tilgængelige opgaver i denne omgang."
        action={
          <Link href={`/lessons/${lessonId}`} className="mt-2">
            <Button variant="secondary">
              <ArrowLeft size={15} /> Tilbage til lektionen
            </Button>
          </Link>
        }
      />
    );
  }

  const shownSolutionSteps =
    question.activityType === "error_correction" ? question.config.shownSolutionSteps : undefined;
  const progressPercent = targetCount > 0 ? Math.min(100, Math.round((correctCount / targetCount) * 100)) : 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-neutral-700 dark:text-neutral-200">
            {modeLabel}: {correctCount} af {targetCount} rigtige
          </span>
          <Link
            href={`/lessons/${lessonId}`}
            className="inline-flex items-center gap-1 text-neutral-400 transition-colors hover:text-brand-600 dark:hover:text-brand-300"
          >
            <ArrowLeft size={14} /> Tilbage til lektionen
          </Link>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          <div
            className="h-full rounded-full bg-brand-500 transition-[width] duration-500"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
        {question.promptDa}
      </h2>

      {/* Keyed on the active question so switching questions resets the
          transcript and input, while a Mistake Clinic retry (same id) keeps
          both — see MathWorkspace's own local state. */}
      {question.activityType === "modelling_task" ? (
        <ModellingTaskWorkspace
          key={practiceSessionQuestionId}
          config={question.config}
          onSubmit={handleSubmitModelling}
        />
      ) : (
        <MathWorkspace
          key={practiceSessionQuestionId}
          mode={mode}
          shownSolutionSteps={shownSolutionSteps}
          onCheckStep={handleCheckStep}
          onSubmit={handleSubmit}
          onExplainStep={aiExplainAvailable ? handleExplainStep : undefined}
        />
      )}

      {lastFeedback && (
        <div
          className={`flex items-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium ${
            lastFeedback.isCorrect
              ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
              : "border-red-200 bg-red-50 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
          }`}
        >
          {lastFeedback.isCorrect ? <CircleCheck size={17} /> : <XCircle size={17} />}
          {lastFeedback.isCorrect
            ? "Rigtigt!"
            : "Ikke helt — her er en ny opgave, der tester det samme."}
        </div>
      )}

      {mode === "practise" && canRetry && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm dark:border-amber-900 dark:bg-amber-950">
          <p className="flex items-center gap-1.5 text-amber-800 dark:text-amber-300">
            <RotateCcw size={15} /> Ret din fejl ovenfor, og aflever igen.
          </p>
          <Button variant="ghost" onClick={handleSkip} isLoading={isSkipping} className="ml-auto">
            <SkipForward size={14} /> Spring over, få et nyt spørgsmål
          </Button>
        </div>
      )}

      {/* error_correction already shows the flawed worked solution as its own
          scaffolding, and modelling_task has no authored hints (it's a
          generator-only activity type, like tangent_line) — skip a button
          that would silently do nothing (HintPanel swallows a missing-hint
          error). */}
      {mode === "practise" &&
        question.activityType !== "error_correction" &&
        question.activityType !== "modelling_task" && (
        <HintPanel
          practiceSessionQuestionId={practiceSessionQuestionId}
          suggestedTier={suggestedHintTier}
        />
      )}
    </div>
  );
}
