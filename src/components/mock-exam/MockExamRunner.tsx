"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useRef, useState } from "react";
import { Clock, Sparkles, CheckCircle2, Circle, Flag, AlertCircle } from "lucide-react";
import {
  startMockExam,
  submitMockExamAnswer,
  submitMockExamModellingAnswer,
  finishMockExam,
} from "@/lib/mock-exam/actions";
import type { MockExamAvailability, MockExamStart } from "@/lib/mock-exam/service";
import type { ClientQuestion } from "@/lib/practice/service";
import { ModellingTaskWorkspace } from "@/components/workspace/ModellingTaskWorkspace";
import { useCountdown, formatCountdown } from "@/lib/hooks/useCountdown";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

if (typeof window !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- same augmentation as MathWorkspace.tsx and friends, required by TS's JSX intrinsic-element typing
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

type Phase = "idle" | "running" | "done";
type QuestionState = { mockExamQuestionId: string; question: ClientQuestion; isCorrect: boolean | null };
type Results = { totalQuestions: number; answeredCount: number; unansweredCount: number; correctCount: number };

export function MockExamRunner({ availability }: { availability: MockExamAvailability }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [session, setSession] = useState<MockExamStart | null>(null);
  const [questions, setQuestions] = useState<QuestionState[]>([]);
  const [results, setResults] = useState<Results | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleStart() {
    setIsStarting(true);
    setError(null);
    try {
      const result = await startMockExam();
      setSession(result);
      setQuestions(result.questions.map((q) => ({ ...q, isCorrect: null })));
      setPhase("running");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke starte øvelsesprøven.");
    } finally {
      setIsStarting(false);
    }
  }

  async function handleFinish() {
    if (!session || isFinishing) return;
    setIsFinishing(true);
    try {
      const res = await finishMockExam(session.sessionId);
      setResults(res);
      setPhase("done");
    } finally {
      setIsFinishing(false);
    }
  }

  function markAnswered(mockExamQuestionId: string, isCorrect: boolean) {
    setQuestions((prev) => prev.map((q) => (q.mockExamQuestionId === mockExamQuestionId ? { ...q, isCorrect } : q)));
  }

  if (phase === "idle") {
    return (
      <Card className="flex flex-col items-center gap-4 py-10 text-center">
        <Sparkles className="text-brand-500" size={40} />
        <div>
          <p className="font-medium text-neutral-900 dark:text-white">
            {availability.templateCount * 2} opgaver · ca. {availability.templateCount * 2 * 10} minutter
          </p>
          <p className="mt-1 max-w-md text-sm text-neutral-500">
            Blander alle de delprøve-1-stil opgavetyper, der findes i systemet for dit niveau lige nu. Du kan
            besvare opgaverne i den rækkefølge, du vil, og afslutte når som helst.
          </p>
        </div>
        <Button onClick={handleStart} isLoading={isStarting}>
          Start øvelsesprøve
        </Button>
        {error && (
          <p className="flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400">
            <AlertCircle size={14} /> {error}
          </p>
        )}
      </Card>
    );
  }

  if (phase === "running" && session) {
    const answeredCount = questions.filter((q) => q.isCorrect !== null).length;
    return (
      <div className="flex flex-col gap-4">
        <ExamTimer durationMinutes={session.durationMinutes} onTimeUp={handleFinish} />

        <div className="flex items-center justify-between rounded-xl border border-neutral-200 bg-white px-4 py-3 text-sm dark:border-neutral-800 dark:bg-neutral-900">
          <span className="text-neutral-600 dark:text-neutral-300">
            {answeredCount} af {questions.length} besvaret
          </span>
          <Button variant="secondary" onClick={handleFinish} isLoading={isFinishing}>
            <Flag size={14} /> Afslut øvelsesprøve
          </Button>
        </div>

        <div className="flex flex-col gap-4">
          {questions.map((q, i) => (
            <QuestionCard key={q.mockExamQuestionId} index={i + 1} state={q} onAnswered={markAnswered} />
          ))}
        </div>

        <Button variant="secondary" onClick={handleFinish} isLoading={isFinishing} className="self-center">
          <Flag size={14} /> Afslut øvelsesprøve
        </Button>
      </div>
    );
  }

  if (phase === "done" && results) {
    return (
      <Card className="flex flex-col items-center gap-3 py-10 text-center">
        <CheckCircle2 className="text-emerald-500" size={40} />
        <p className="font-medium text-neutral-900 dark:text-white">
          {results.correctCount} af {results.answeredCount} besvarede opgaver var rigtige
        </p>
        <p className="text-sm text-neutral-500">
          {results.unansweredCount > 0
            ? `${results.unansweredCount} af ${results.totalQuestions} opgaver blev ikke besvaret.`
            : "Du nåede at besvare alle opgaverne."}
        </p>
      </Card>
    );
  }

  return null;
}

function ExamTimer({ durationMinutes, onTimeUp }: { durationMinutes: number; onTimeUp: () => void }) {
  const secondsLeft = useCountdown(durationMinutes * 60, onTimeUp);
  const low = secondsLeft < 300;
  return (
    <div
      className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 font-mono text-lg font-bold ${
        low
          ? "border-amber-300 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-300"
          : "border-neutral-200 bg-white text-neutral-900 dark:border-neutral-800 dark:bg-neutral-900 dark:text-white"
      }`}
    >
      <Clock size={18} />
      {formatCountdown(secondsLeft)}
    </div>
  );
}

function QuestionCard({
  index,
  state,
  onAnswered,
}: {
  index: number;
  state: QuestionState;
  onAnswered: (mockExamQuestionId: string, isCorrect: boolean) => void;
}) {
  const fieldRef = useRef<MathfieldElement>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { question, isCorrect } = state;

  async function handleSubmitLatex() {
    const latex = fieldRef.current?.getValue("latex")?.trim() ?? "";
    if (!latex) return;
    setIsSubmitting(true);
    try {
      const res = await submitMockExamAnswer({ mockExamQuestionId: state.mockExamQuestionId, latex });
      onAnswered(state.mockExamQuestionId, res.isCorrect);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleSubmitModelling(ratePercentRaw: string, predictedValueRaw: string, isGrowth: boolean | null) {
    const res = await submitMockExamModellingAnswer({
      mockExamQuestionId: state.mockExamQuestionId,
      ratePercentRaw,
      predictedValueRaw,
      isGrowth,
    });
    onAnswered(state.mockExamQuestionId, res.isCorrect);
    return {
      validationResult: res.isCorrect ? ("correct" as const) : ("arithmetic_slip" as const),
      detailDa: res.isCorrect ? "Rigtigt." : "Ikke rigtigt endnu — men besvarelsen er låst fast i øvelsesprøven.",
      fieldResults: { rate: res.isCorrect, prediction: res.isCorrect, growth: res.isCorrect },
      canRetry: false,
    };
  }

  const locked = isCorrect !== null;

  return (
    <Card className="flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">Opgave {index}</span>
        {locked &&
          (isCorrect ? (
            <span className="flex items-center gap-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 size={14} /> Besvaret
            </span>
          ) : (
            <span className="flex items-center gap-1 text-xs font-medium text-neutral-400">
              <Circle size={14} /> Besvaret
            </span>
          ))}
      </div>
      <p className="font-medium text-neutral-900 dark:text-white">{question.promptDa}</p>

      {question.activityType === "modelling_task" ? (
        <fieldset disabled={locked} className="disabled:opacity-60">
          <ModellingTaskWorkspace config={question.config} onSubmit={handleSubmitModelling} />
        </fieldset>
      ) : (
        <div className="flex items-center gap-2">
          <math-field
            ref={fieldRef}
            suppressHydrationWarning
            className="flex-1 rounded-lg border border-neutral-300 px-3 py-2.5 text-lg transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
          <Button onClick={handleSubmitLatex} isLoading={isSubmitting} disabled={locked}>
            Aflever
          </Button>
        </div>
      )}
    </Card>
  );
}
