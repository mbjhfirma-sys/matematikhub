"use client";

import type React from "react";
import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, RefreshCw, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { getPracticeRoundStateAction, finishPracticeRoundAction, startNewPracticeRoundAction, type PracticeRoundState } from "@/lib/lessons/practice-round-actions";
import { WIDGET_COMPONENT_BY_FAMILY } from "@/components/lessons/dynamic-lesson-widgets";

type GeneratedWidgetComponent = React.ComponentType<{
  catalogueCode: string;
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
  mode?: "practise" | "demonstrate";
  // Release-gate directive §1 — threaded only by `PersistedPracticeRound`
  // below, so an exercise instance a widget creates or resumes while
  // inside a real guided round gets explicitly claimed into it. Every
  // other caller of these same widgets (the standalone /practise page,
  // Demonstrate, teaching mode, Exercise Studio preview) never passes
  // this, by construction, and so never inflates a round's progress.
  practiceRoundId?: string;
}>;

type PracticeSessionProps = {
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
};

/**
 * Learning-experience directive §6/§1 ("a student must be able to complete
 * multiple questions in one guided practice session... implement a
 * coherent guided practice round using existing persisted exercise
 * instances"): a thin session loop around a lesson's existing
 * generated-practice widget.
 *
 * Reviewer preview (an unapproved family's stateless, non-persisted
 * instance) and a real student's practice both reuse the exact same
 * widget-remount mechanism, but preview can never be backed by a
 * database round — there is nothing in `exercise_instances` to count, by
 * design — so it keeps the session-local counting loop this component
 * always had. A real student's round is instead backed by a persisted
 * `practice_rounds` row (practice-round-service.ts), so progress survives
 * reload and leaving the chapter.
 */
export function PracticeSession(props: PracticeSessionProps) {
  if (props.preview) return <PreviewPracticeLoop {...props} preview={props.preview} />;
  return <PersistedPracticeRound {...props} />;
}

function PreviewPracticeLoop({ Widget, catalogueCode, preview, onGraded }: PracticeSessionProps) {
  const [attemptKey, setAttemptKey] = useState(0);
  const [completedCount, setCompletedCount] = useState(0);
  const [showContinuePrompt, setShowContinuePrompt] = useState(false);

  const handleQuestionGraded = useCallback(() => {
    setCompletedCount((n) => n + 1);
    setShowContinuePrompt(true);
    onGraded();
  }, [onGraded]);

  return (
    <div className="flex flex-col gap-3">
      <Widget key={attemptKey} catalogueCode={catalogueCode} onGraded={handleQuestionGraded} preview={preview} />
      {showContinuePrompt && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-900 dark:bg-emerald-950/40">
          <span className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
            {completedCount} {completedCount === 1 ? "opgave" : "opgaver"} gennemført (forhåndsvisning — ikke gemt).
          </span>
          <Button
            onClick={() => {
              setShowContinuePrompt(false);
              setAttemptKey((k) => k + 1);
            }}
          >
            <RefreshCw size={14} /> Næste opgave
          </Button>
        </div>
      )}
    </div>
  );
}

function PersistedPracticeRound({ Widget, catalogueCode, onGraded, lessonId, showDemonstrateLink }: PracticeSessionProps) {
  const [attemptKey, setAttemptKey] = useState(0);
  const [round, setRound] = useState<PracticeRoundState | null>(null);
  const [showContinuePrompt, setShowContinuePrompt] = useState(false);
  const [isFinishing, setIsFinishing] = useState(false);
  const [isStartingNewRound, setIsStartingNewRound] = useState(false);

  useEffect(() => {
    let cancelled = false;
    getPracticeRoundStateAction(lessonId).then((state) => {
      if (!cancelled) setRound(state);
    });
    return () => {
      cancelled = true;
    };
  }, [lessonId]);

  // Known render-loop defect class (see ChapterPlayer.tsx's own
  // `handleStepGraded`/LessonStepPath.tsx's `handleGraded`, already fixed
  // there the same way): the generated-exercise widgets' own
  // `useEffect(() => { if (isComplete) onGraded?.(); }, [isComplete, onGraded])`
  // refires on every render where `onGraded` is a fresh closure — a stable
  // reference here is required, not optional.
  //
  // UNIFIED LEARNING EXPERIENCE directive §5/§6: "the first correct
  // answer must NOT complete the whole activity... complete the required
  // exercise sequence first." onGraded() bubbles up to LessonStepPath/
  // ChapterPlayer's own step-done tracking, so it must fire only once the
  // freshly-fetched round state says the round actually reached its
  // target — `state.finished` alone is NOT enough: it is also true once
  // the round is closed early (the student's own "Jeg er færdig", or a
  // concurrent tab finishing it while this one is still mid-question),
  // which must never grant step-level completion credit.
  const handleQuestionGraded = useCallback(async () => {
    const state = await getPracticeRoundStateAction(lessonId);
    setRound(state);
    setShowContinuePrompt(true);
    if (state.reachedTarget) onGraded();
  }, [onGraded, lessonId]);

  function handleNextQuestion() {
    setShowContinuePrompt(false);
    setAttemptKey((k) => k + 1);
  }

  async function handleFinishSession() {
    setShowContinuePrompt(false);
    if (!round) return;
    setIsFinishing(true);
    try {
      const state = await finishPracticeRoundAction(lessonId, round.roundId);
      setRound(state);
    } finally {
      setIsFinishing(false);
    }
  }

  async function handleStartNewRound() {
    setIsStartingNewRound(true);
    try {
      const state = await startNewPracticeRoundAction(lessonId);
      setAttemptKey((k) => k + 1);
      setRound(state);
    } finally {
      setIsStartingNewRound(false);
    }
  }

  // UNIFIED LEARNING EXPERIENCE directive §10: a curated sequence (round.
  // currentFamilyId set) can need a DIFFERENT widget per step than this
  // lesson's one fixed `Widget` prop — resolved from the family the
  // server says this step actually needs, never guessed client-side.
  // Every other lesson (currentFamilyId null, or no registered kind for
  // it yet) keeps rendering the exact same fixed `Widget` as before. A
  // plain Record index, not a lookup function call — the same shape
  // every other `DYNAMIC_LESSON_WIDGETS[catalogueCode]` caller already
  // uses — so the component reference stays one React (and the
  // static-components lint rule) can see is pre-existing and stable,
  // never freshly built inside a render.
  const currentFamilyId = round?.currentFamilyId ?? null;
  const ActiveWidget = (currentFamilyId && WIDGET_COMPONENT_BY_FAMILY[currentFamilyId]) || Widget;

  if (round === null) return null; // one round-trip to resume/start the persisted round before rendering anything

  const questionNumber = Math.min(round.completedCount + 1, round.targetCount);

  return (
    <div className="flex flex-col gap-3">
      {!round.finished && (
        <>
          {/* Not a <p>: e2e specs locate the exercise prompt via the
              established `main p.font-medium` convention (exercise-ui.tsx's
              ExercisePrompt) — a <p> here, even without that class, risks
              colliding with it again later. */}
          <span className="block text-xs text-neutral-400">
            Spørgsmål {questionNumber} af {round.targetCount}
          </span>
          <ActiveWidget key={attemptKey} catalogueCode={catalogueCode} onGraded={handleQuestionGraded} practiceRoundId={round.roundId} />
        </>
      )}

      {/* Release-gate directive §2 — reaching the target now finishes the
          round on its own (toState's own auto-finish check), so a question
          that triggers that must show ONLY the finished panel below, never
          this "keep going" banner at the same time. */}
      {showContinuePrompt && !round.finished && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 dark:border-emerald-900 dark:bg-emerald-950/40">
          <span className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
            {round.completedCount} {round.completedCount === 1 ? "opgave" : "opgaver"} gennemført i denne øvelsesrunde.
          </span>
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handleFinishSession} isLoading={isFinishing}>
              Jeg er færdig
            </Button>
            <Button onClick={handleNextQuestion}>
              <RefreshCw size={14} /> Næste opgave
            </Button>
          </div>
        </div>
      )}

      {round.finished && (
        <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-neutral-50 px-4 py-3 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="flex items-center gap-1.5 text-sm font-medium text-neutral-700 dark:text-neutral-300">
            <CheckCircle2 size={15} className="text-emerald-500" />
            {round.reachedTarget
              ? `Du nåede målet: ${round.completedCount} ${round.completedCount === 1 ? "opgave" : "opgaver"} gennemført.`
              : `Du stoppede efter ${round.completedCount} af ${round.targetCount} opgaver.`}
          </div>
          <ul className="flex flex-col gap-1 text-sm text-neutral-600 dark:text-neutral-400">
            {round.firstTryCount > 0 && <li>{round.firstTryCount} rigtige i første forsøg.</li>}
            {round.retriedCount > 0 && <li>{round.retriedCount} løst efter et par forsøg.</li>}
            {round.assistedCount > 0 && <li>{round.assistedCount} løst med hjælp fra et hint.</li>}
          </ul>
          {round.misconceptionLabels.length > 0 && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
              <p className="font-medium">Noget at øve mere på:</p>
              <ul className="mt-1 list-inside list-disc">
                {round.misconceptionLabels.map((label) => (
                  <li key={label}>{label}</li>
                ))}
              </ul>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleStartNewRound} isLoading={isStartingNewRound}>
              <RefreshCw size={14} /> Øv flere opgaver
            </Button>
            {showDemonstrateLink && (
              <Link
                href={`/lessons/${lessonId}/demonstrate`}
                className="inline-flex w-fit items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-brand-700"
              >
                <Sparkles size={14} /> Vis hvad du kan
              </Link>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
