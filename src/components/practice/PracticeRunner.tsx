"use client";

import { useState } from "react";
import Link from "next/link";
import { MathWorkspace } from "@/components/workspace/MathWorkspace";
import { HintPanel } from "@/components/hints/HintPanel";
import { checkStep, submitAnswer } from "@/lib/practice/actions";
import type { ClientQuestion } from "@/lib/practice/service";

export function PracticeRunner({
  mode,
  lessonId,
  initialPracticeSessionQuestionId,
  initialQuestion,
  initialCorrectCount,
  targetCount,
  initialExhausted,
  initialCompleted,
}: {
  mode: "practise" | "demonstrate";
  lessonId: string;
  initialPracticeSessionQuestionId: string | null;
  initialQuestion: ClientQuestion | null;
  initialCorrectCount: number;
  targetCount: number;
  initialExhausted: boolean;
  initialCompleted: boolean;
}) {
  const [practiceSessionQuestionId, setPracticeSessionQuestionId] = useState(
    initialPracticeSessionQuestionId,
  );
  const [question, setQuestion] = useState(initialQuestion);
  const [correctCount, setCorrectCount] = useState(initialCorrectCount);
  const [completed, setCompleted] = useState(initialCompleted);
  const [exhausted, setExhausted] = useState(initialExhausted);
  const [lastFeedback, setLastFeedback] = useState<{
    isCorrect: boolean;
  } | null>(null);

  async function handleCheckStep(latex: string, stepNumber: number) {
    if (!practiceSessionQuestionId) throw new Error("Ingen aktiv opgave.");
    return checkStep({ practiceSessionQuestionId, stepNumber, latex });
  }

  async function handleSubmit(latex: string, stepNumber: number) {
    if (!practiceSessionQuestionId) return;
    const res = await submitAnswer({ practiceSessionQuestionId, stepNumber, latex });

    setCorrectCount(res.correctCount);
    setLastFeedback({ isCorrect: res.isCorrect });

    setTimeout(() => {
      setLastFeedback(null);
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
    }, 1200);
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

      <MathWorkspace mode={mode} onCheckStep={handleCheckStep} onSubmit={handleSubmit} />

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

      {mode === "practise" && (
        <HintPanel practiceSessionQuestionId={practiceSessionQuestionId} />
      )}
    </div>
  );
}
