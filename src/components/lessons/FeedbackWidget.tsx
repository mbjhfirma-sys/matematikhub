"use client";

import { useState } from "react";
import { submitLessonFeedback } from "@/lib/lessons/actions";

export function FeedbackWidget({
  lessonVideoId,
  initialRating,
  initialComment,
}: {
  lessonVideoId: string;
  initialRating?: number | null;
  initialComment?: string | null;
}) {
  const [rating, setRating] = useState(initialRating ?? 0);
  const [comment, setComment] = useState(initialComment ?? "");
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");

  async function handleSubmit() {
    if (rating < 1) return;
    setStatus("saving");
    await submitLessonFeedback({
      lessonVideoId,
      rating,
      comment: comment || undefined,
    });
    setStatus("saved");
  }

  return (
    <div className="flex flex-col gap-2 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
      <p className="text-sm font-medium">Var forklaringen let at forstå?</p>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => {
              setRating(n);
              setStatus("idle");
            }}
            aria-label={`${n} ud af 5`}
            className={`h-8 w-8 rounded-full border text-sm ${
              rating >= n
                ? "border-neutral-900 bg-neutral-900 text-white dark:border-white dark:bg-white dark:text-neutral-900"
                : "border-neutral-300 dark:border-neutral-700"
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      <textarea
        value={comment}
        onChange={(e) => {
          setComment(e.target.value);
          setStatus("idle");
        }}
        placeholder="Valgfri kommentar…"
        rows={2}
        className="rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
      />
      <button
        type="button"
        onClick={handleSubmit}
        disabled={rating < 1 || status === "saving"}
        className="self-start rounded-md border border-neutral-300 px-3 py-1.5 text-sm font-medium disabled:opacity-50 dark:border-neutral-700"
      >
        {status === "saved"
          ? "Tak for din feedback ✓"
          : status === "saving"
            ? "Sender…"
            : "Send feedback"}
      </button>
    </div>
  );
}
