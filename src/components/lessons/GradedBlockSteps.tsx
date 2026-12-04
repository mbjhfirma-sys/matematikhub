"use client";

import { useState } from "react";
import { HelpCircle, ListChecks, CheckCircle2, XCircle } from "lucide-react";
import { submitKnowledgeCheckAnswer, submitQuizSet } from "@/lib/lessons/content-block-actions";
import type { ClientLessonContentBlockContent } from "@/lib/lessons/content-blocks";
import { Button } from "@/components/ui/Button";
import { MathText } from "@/components/lessons/MathText";

// Shared by LessonStepPath (one lesson's own blocks, in authored order) and
// ChapterPlayer (the chapter page's inline step path) — grading and
// persistence are identical either way, only the surrounding navigation
// differs.
export type GradedResult = { correctCount: number; totalCount: number };

export function KnowledgeCheckStep({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Extract<ClientLessonContentBlockContent, { type: "knowledge_check" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{ isCorrect: boolean; explanationDa: string } | null>(null);

  async function handleSubmit() {
    if (!selectedId) return;
    setIsSubmitting(true);
    try {
      const res = await submitKnowledgeCheckAnswer(blockId, selectedId);
      setResult(res);
      onGraded({ correctCount: res.isCorrect ? 1 : 0, totalCount: 1 });
    } finally {
      setIsSubmitting(false);
    }
  }

  const locked = result?.isCorrect === true;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
        <HelpCircle size={14} /> Tjek din forståelse
      </div>
      <p className="font-medium text-neutral-900 dark:text-white">
        <MathText text={content.promptDa} />
      </p>
      <div className="flex flex-col gap-2">
        {content.options.map((option) => {
          const isSelected = selectedId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              disabled={locked}
              onClick={() => {
                setSelectedId(option.id);
                setResult(null);
              }}
              className={`rounded-lg border p-3 text-left text-sm transition-colors disabled:opacity-60 ${
                isSelected
                  ? "border-brand-400 bg-brand-50 dark:border-brand-700 dark:bg-brand-900/30"
                  : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
              }`}
            >
              <MathText text={option.textDa} />
            </button>
          );
        })}
      </div>

      {result && (
        <p
          className={`flex items-start gap-1.5 text-sm ${
            result.isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
          }`}
        >
          {result.isCorrect ? (
            <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
          ) : (
            <XCircle size={15} className="mt-0.5 shrink-0" />
          )}
          <MathText text={result.explanationDa} />
        </p>
      )}

      {!locked && (
        <Button onClick={handleSubmit} disabled={!selectedId} isLoading={isSubmitting} className="self-start">
          Tjek svar
        </Button>
      )}
    </div>
  );
}

export function QuizSetStep({
  blockId,
  titleDa,
  content,
  onGraded,
}: {
  blockId: string;
  titleDa: string | null;
  content: Extract<ClientLessonContentBlockContent, { type: "quiz_set" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<{
    results: { questionId: string; isCorrect: boolean; explanationDa: string }[];
    correctCount: number;
    totalCount: number;
  } | null>(null);

  const allAnswered = content.questions.every((q) => answers[q.id]);

  async function handleSubmit() {
    setIsSubmitting(true);
    try {
      const payload = content.questions.map((q) => ({ questionId: q.id, selectedOptionId: answers[q.id] }));
      const res = await submitQuizSet(blockId, payload);
      setResult(res);
      onGraded({ correctCount: res.correctCount, totalCount: res.totalCount });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-neutral-400 uppercase">
          <ListChecks size={14} /> {titleDa ?? "Quiz"}
        </div>
        {result && (
          <span className="text-sm font-medium text-neutral-600 dark:text-neutral-300">
            {result.correctCount} af {result.totalCount} rigtige
          </span>
        )}
      </div>

      {content.questions.map((question, qi) => {
        const questionResult = result?.results.find((r) => r.questionId === question.id);
        return (
          <div key={question.id} className="flex flex-col gap-2">
            <p className="font-medium text-neutral-900 dark:text-white">
              {qi + 1}. <MathText text={question.promptDa} />
            </p>
            <div className="flex flex-col gap-2">
              {question.options.map((option) => {
                const isSelected = answers[question.id] === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    disabled={!!result}
                    onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: option.id }))}
                    className={`rounded-lg border p-3 text-left text-sm transition-colors disabled:opacity-60 ${
                      isSelected
                        ? "border-brand-400 bg-brand-50 dark:border-brand-700 dark:bg-brand-900/30"
                        : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
                    }`}
                  >
                    <MathText text={option.textDa} />
                  </button>
                );
              })}
            </div>
            {questionResult && (
              <p
                className={`flex items-start gap-1.5 text-sm ${
                  questionResult.isCorrect ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
                }`}
              >
                {questionResult.isCorrect ? (
                  <CheckCircle2 size={15} className="mt-0.5 shrink-0" />
                ) : (
                  <XCircle size={15} className="mt-0.5 shrink-0" />
                )}
                <MathText text={questionResult.explanationDa} />
              </p>
            )}
          </div>
        );
      })}

      {!result && (
        <Button onClick={handleSubmit} disabled={!allAnswered} isLoading={isSubmitting} className="self-start">
          Aflever quiz
        </Button>
      )}
    </div>
  );
}
