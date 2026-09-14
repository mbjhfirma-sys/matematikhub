"use client";

import { useState } from "react";
import Link from "next/link";
import { MathWorkspace, type ValidationResult } from "@/components/workspace/MathWorkspace";
import { HintPanel } from "@/components/hints/HintPanel";
import { checkStep, submitAnswer, skipQuestion } from "@/lib/practice/actions";
import { explainStep } from "@/lib/practice/ai-explain";
import type { ClientQuestion } from "@/lib/practice/service";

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
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <h2 className="text-2xl font-semibold">
          {mode === "practise" ? "Godt gået!" : "Færdig!"}
        </h2>
        <p className="text-neutral-500">
          Du svarede rigtigt på {correctCount} af {targetCount} opgaver.
        </p>
        <Link href={`/lessons/${lessonId}`} className="underline">
          Tilbage til lektionen
        </Link>
      </div>
    );
  }

  if (exhausted || !question || !practiceSessionQuestionId) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <h2 className="text-xl font-semibold">Ingen flere opgaver lige nu</h2>
        <p className="text-neutral-500">
          Du har besvaret alle tilgængelige opgaver i denne omgang.
        </p>
        <Link href={`/lessons/${lessonId}`} className="underline">
          Tilbage til lektionen
        </Link>
      </div>
    );
  }

  const shownSolutionSteps =
    question.activityType === "error_correction" ? question.config.shownSolutionSteps : undefined;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between text-sm text-neutral-500">
        <span>
          {modeLabel}: {correctCount} af {targetCount} rigtige
        </span>
        <Link href={`/lessons/${lessonId}`} className="underline">
          Tilbage til lektionen
        </Link>
      </div>

      <h2 className="text-lg font-medium">{question.promptDa}</h2>

      {/* Keyed on the active question so switching questions resets the
          transcript and input, while a Mistake Clinic retry (same id) keeps
          both — see MathWorkspace's own local state. */}
      <MathWorkspace
        key={practiceSessionQuestionId}
        mode={mode}
        shownSolutionSteps={shownSolutionSteps}
        onCheckStep={handleCheckStep}
        onSubmit={handleSubmit}
        onExplainStep={aiExplainAvailable ? handleExplainStep : undefined}
      />

      {lastFeedback && (
        <p
          className={
            lastFeedback.isCorrect
              ? "text-green-600 dark:text-green-400"
              : "text-red-600 dark:text-red-400"
          }
        >
          {lastFeedback.isCorrect
            ? "Rigtigt!"
            : "Ikke helt — her er en ny opgave, der tester det samme."}
        </p>
      )}

      {mode === "practise" && canRetry && (
        <div className="flex flex-wrap items-center gap-3 rounded-md border border-neutral-200 p-3 text-sm dark:border-neutral-800">
          <p className="text-neutral-600 dark:text-neutral-400">
            Ret din fejl ovenfor, og aflever igen.
          </p>
          <button
            type="button"
            onClick={handleSkip}
            disabled={isSkipping}
            className="ml-auto underline disabled:opacity-50"
          >
            {isSkipping ? "Springer over…" : "Spring over, få et nyt spørgsmål"}
          </button>
        </div>
      )}

      {/* error_correction already shows the flawed worked solution as its own
          scaffolding — no hints are authored for it, so skip a button that
          would silently do nothing (HintPanel swallows a missing-hint error). */}
      {mode === "practise" && question.activityType !== "error_correction" && (
        <HintPanel
          practiceSessionQuestionId={practiceSessionQuestionId}
          suggestedTier={suggestedHintTier}
        />
      )}
    </div>
  );
}
