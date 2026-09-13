"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { submitAnswer } from "@/lib/quizzes/actions";
import type { ClientQuestion } from "@/lib/quizzes/service";
import { GeoGebraApplet, type GeoGebraApi } from "@/components/geogebra/GeoGebraApplet";
import { runGeoGebraChecks } from "@/lib/geogebra/evaluate";

type Feedback = { isCorrect: boolean; correctOptionId: string | null } | null;

type SubmitResult = Awaited<ReturnType<typeof submitAnswer>>;

export function QuizAttemptRunner({
  attemptId,
  lessonId,
  initialQuestion,
  initialCorrectCount,
  targetCount,
  initialBankExhausted,
  initialCompleted,
}: {
  attemptId: string;
  lessonId: string;
  initialQuestion: ClientQuestion | null;
  initialCorrectCount: number;
  targetCount: number;
  initialBankExhausted: boolean;
  initialCompleted: boolean;
}) {
  const [question, setQuestion] = useState(initialQuestion);
  const [correctCount, setCorrectCount] = useState(initialCorrectCount);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [completed, setCompleted] = useState(initialCompleted);
  const [bankExhausted, setBankExhausted] = useState(initialBankExhausted);
  const [isSubmitting, setIsSubmitting] = useState(false);

  function applyResult(res: SubmitResult) {
    setCorrectCount(res.correctCount);
    setFeedback({
      isCorrect: res.result === "correct",
      correctOptionId: res.correctOptionId,
    });
    setIsSubmitting(false);

    if (res.attemptCompleted) {
      setTimeout(() => {
        setCompleted(true);
        setQuestion(null);
      }, 1200);
    } else if (res.bankExhausted) {
      setTimeout(() => {
        setBankExhausted(true);
        setQuestion(null);
      }, 1200);
    } else {
      setTimeout(() => {
        setQuestion(res.nextQuestion);
        setFeedback(null);
      }, 1400);
    }
  }

  if (completed) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <h2 className="text-2xl font-semibold">Quiz gennemført! 🎉</h2>
        <p className="text-neutral-500">
          Du svarede rigtigt på {correctCount} af {targetCount} spørgsmål.
        </p>
        {lessonId && (
          <Link href={`/lessons/${lessonId}`} className="underline">
            Tilbage til lektionen
          </Link>
        )}
      </div>
    );
  }

  if (bankExhausted || !question) {
    return (
      <div className="flex flex-col items-center gap-4 py-12 text-center">
        <h2 className="text-xl font-semibold">Ingen flere spørgsmål lige nu</h2>
        <p className="text-neutral-500">
          Du har besvaret alle tilgængelige spørgsmål i denne omgang. Prøv
          igen senere.
        </p>
        {lessonId && (
          <Link href={`/lessons/${lessonId}`} className="underline">
            Tilbage til lektionen
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between text-sm text-neutral-500">
        <span>
          {correctCount} af {targetCount} rigtige
        </span>
        {lessonId && (
          <Link href={`/lessons/${lessonId}`} className="underline">
            Tilbage til lektionen
          </Link>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-medium">{question.promptDa}</h2>

        {question.questionType === "multiple_choice" ? (
          <MultipleChoiceQuestion
            key={question.id}
            attemptId={attemptId}
            question={question}
            feedback={feedback}
            isSubmitting={isSubmitting}
            setIsSubmitting={setIsSubmitting}
            onResult={applyResult}
          />
        ) : (
          <GeoGebraQuestion
            key={question.id}
            attemptId={attemptId}
            question={question}
            feedback={feedback}
            isSubmitting={isSubmitting}
            setIsSubmitting={setIsSubmitting}
            onResult={applyResult}
          />
        )}
      </div>
    </div>
  );
}

function FeedbackLine({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  return (
    <p
      className={
        feedback.isCorrect
          ? "text-green-600 dark:text-green-400"
          : "text-red-600 dark:text-red-400"
      }
    >
      {feedback.isCorrect ? "Rigtigt!" : "Forkert — her er en ny opgave."}
    </p>
  );
}

function MultipleChoiceQuestion({
  attemptId,
  question,
  feedback,
  isSubmitting,
  setIsSubmitting,
  onResult,
}: {
  attemptId: string;
  question: ClientQuestion;
  feedback: Feedback;
  isSubmitting: boolean;
  setIsSubmitting: (v: boolean) => void;
  onResult: (res: SubmitResult) => void;
}) {
  const [selectedOptionId, setSelectedOptionId] = useState<string | null>(null);

  async function handleSubmit() {
    if (!selectedOptionId) return;
    setIsSubmitting(true);
    const res = await submitAnswer({
      attemptId,
      questionId: question.id,
      answer: { type: "multiple_choice", selectedOptionId },
    });
    onResult(res);
  }

  return (
    <>
      <div className="flex flex-col gap-2">
        {(question.choices ?? []).map((choice) => {
          const isSelected = selectedOptionId === choice.id;
          const showAsCorrect = !!feedback && choice.id === feedback.correctOptionId;
          const showAsWrong = !!feedback && isSelected && !feedback.isCorrect;

          return (
            <button
              key={choice.id}
              type="button"
              disabled={!!feedback || isSubmitting}
              onClick={() => setSelectedOptionId(choice.id)}
              className={`rounded-md border px-4 py-2 text-left ${
                showAsCorrect
                  ? "border-green-600 bg-green-50 dark:bg-green-950"
                  : showAsWrong
                    ? "border-red-600 bg-red-50 dark:bg-red-950"
                    : isSelected
                      ? "border-neutral-900 dark:border-white"
                      : "border-neutral-300 dark:border-neutral-700"
              }`}
            >
              {choice.text}
            </button>
          );
        })}
      </div>

      <FeedbackLine feedback={feedback} />

      {!feedback && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!selectedOptionId || isSubmitting}
          className="self-start rounded-md bg-neutral-900 px-4 py-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          {isSubmitting ? "Sender…" : "Svar"}
        </button>
      )}
    </>
  );
}

function GeoGebraQuestion({
  attemptId,
  question,
  feedback,
  isSubmitting,
  setIsSubmitting,
  onResult,
}: {
  attemptId: string;
  question: ClientQuestion;
  feedback: Feedback;
  isSubmitting: boolean;
  setIsSubmitting: (v: boolean) => void;
  onResult: (res: SubmitResult) => void;
}) {
  const apiRef = useRef<GeoGebraApi | null>(null);
  const config = question.geogebraConfig;

  async function handleSubmit() {
    if (!config || !apiRef.current) return;
    setIsSubmitting(true);
    const isCorrect = runGeoGebraChecks(apiRef.current, config.checks);
    const res = await submitAnswer({
      attemptId,
      questionId: question.id,
      answer: { type: "geogebra", isCorrect },
    });
    onResult(res);
  }

  if (!config) return null;

  return (
    <>
      <GeoGebraApplet
        appName={config.appName}
        setupCommands={config.setupCommands}
        onReady={(api) => {
          apiRef.current = api;
        }}
      />

      <FeedbackLine feedback={feedback} />

      {!feedback && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={isSubmitting}
          className="self-start rounded-md bg-neutral-900 px-4 py-2 font-medium text-white disabled:opacity-50 dark:bg-white dark:text-neutral-900"
        >
          {isSubmitting ? "Sender…" : "Svar"}
        </button>
      )}
    </>
  );
}
