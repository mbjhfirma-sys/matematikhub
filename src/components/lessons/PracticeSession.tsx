"use client";

import type React from "react";
import { useCallback, useState } from "react";
import Link from "next/link";
import { CheckCircle2, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";

type GeneratedWidgetComponent = React.ComponentType<{
  catalogueCode: string;
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
  mode?: "practise" | "demonstrate";
}>;

/**
 * Learning-experience directive §6 ("a student must be able to complete
 * multiple questions in one guided practice session without repeatedly
 * navigating away [or] manually regenerating individual questions"): a
 * thin, purely client-side session loop around a lesson's existing
 * generated-practice widget.
 *
 * Deliberately reuses everything and adds nothing to the mathematical
 * side: `getOrCreateActiveInstance` already returns a brand-new instance
 * once the previous one is complete (`instance-store.ts`'s own
 * `isComplete: false` filter), so "another question" is just remounting
 * the SAME widget component with a fresh `key` — no new grading engine,
 * no new exercise family, no new database table. The running count this
 * component tracks is session-local UI state only; it intentionally does
 * NOT persist across a reload — the student's actual completion/mastery
 * evidence (what the directive calls "meaningful progress") already
 * persists through the existing per-step completion row and exercise
 * instances, independently of this component.
 */
export function PracticeSession({
  Widget,
  catalogueCode,
  preview,
  onGraded,
  lessonId,
  showDemonstrateLink,
}: {
  Widget: GeneratedWidgetComponent;
  catalogueCode: string;
  preview?: { familyId: string; seed: string };
  onGraded: () => void;
  lessonId: string;
  // Only a mode-aware widget (dynamic-lesson-widgets.ts's own
  // isModeAwareWidget) actually records a genuine, independently-tracked
  // Demonstrate instance — for any other lesson, offering this link would
  // silently hand the Demonstrate page a widget that ignores `mode`
  // entirely, misrepresenting a plain practise attempt as independent
  // mastery evidence. The caller decides this once, from the real registry,
  // rather than this component guessing.
  showDemonstrateLink: boolean;
}) {
  const [attemptKey, setAttemptKey] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [showContinuePrompt, setShowContinuePrompt] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);

  // Known render-loop defect class (see ChapterPlayer.tsx's own
  // `handleStepGraded`/LessonStepPath.tsx's `handleGraded`, already fixed
  // there the same way): the generated-exercise widgets' own
  // `useEffect(() => { if (isComplete) onGraded?.(); }, [isComplete, onGraded])`
  // refires on every render where `onGraded` is a fresh closure — a stable
  // reference here is required, not optional.
  const handleQuestionGraded = useCallback(() => {
    setCompletedCount((n) => n + 1);
    setShowContinuePrompt(true);
    onGraded();
  }, [onGraded]);

  function handleNextQuestion() {
    setShowContinuePrompt(false);
    setAttemptKey((k) => k + 1);
  }

  function handleFinishSession() {
    setShowContinuePrompt(false);
    setSessionFinished(true);
  }

  return (
    <div className="flex flex-col gap-3">
      <Widget key={attemptKey} catalogueCode={catalogueCode} onGraded={handleQuestionGraded} preview={preview} />

      {showContinuePrompt && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-900 dark:bg-emerald-950/40">
          <span className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
            {completedCount} {completedCount === 1 ? "opgave" : "opgaver"} gennemført i denne øvelsesrunde.
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handleFinishSession}>
              Jeg er færdig
            </Button>
            <Button onClick={handleNextQuestion}>
              <RefreshCw size={14} /> Næste opgave
            </Button>
          </div>
        </div>
      )}

      {sessionFinished && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900">
          <span className="flex items-center gap-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300">
            <CheckCircle2 size={15} className="text-emerald-500" />
            {completedCount} {completedCount === 1 ? "opgave" : "opgaver"} gennemført.
          </span>
          {showDemonstrateLink && (
            <Link
              href={`/lessons/${lessonId}/demonstrate`}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700"
            >
              <Sparkles size={14} /> Vis hvad du kan
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
