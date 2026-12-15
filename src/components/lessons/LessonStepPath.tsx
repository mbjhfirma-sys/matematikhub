"use client";

import { useCallback, useState } from "react";
import {
  BookOpen,
  Lightbulb,
  HelpCircle,
  PlayCircle,
  ListChecks,
  Compass,
  Puzzle,
  Shuffle,
  Check,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { markStepRead } from "@/lib/lessons/content-block-actions";
import type { ClientLessonContentBlock } from "@/lib/lessons/content-blocks";
import { GeoGebraApplet } from "@/components/geogebra/GeoGebraApplet";
import { VideoOrPlaceholder } from "@/components/lessons/VideoOrPlaceholder";
import { KnowledgeCheckStep, QuizSetStep } from "@/components/lessons/GradedBlockSteps";
import { MathText } from "@/components/lessons/MathText";
import { InteractiveExerciseStep } from "@/components/lessons/InteractiveExercises";
import { DYNAMIC_LESSON_WIDGETS, isModeAwareWidget } from "@/components/lessons/dynamic-lesson-widgets";
import { TEACHING_MODE_WIDGETS } from "@/components/teaching/teaching-mode-widgets";
import { PracticeSession } from "@/components/lessons/PracticeSession";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export const STEP_ICONS: Record<string, React.ComponentType<{ size?: number; className?: string }>> = {
  text_explanation: BookOpen,
  definition: BookOpen,
  worked_example: Lightbulb,
  interactive_explore: Compass,
  knowledge_check: HelpCircle,
  video: PlayCircle,
  quiz_set: ListChecks,
  summary: BookOpen,
  interactive_exercise: Puzzle,
  generated_practice: Shuffle,
  teaching_explore: Compass,
};

// Reading steps (no answer to grade) complete as soon as the student
// advances past them — there's nothing to check, so "done" just means
// "reached".
const GRADED_TYPES = new Set(["knowledge_check", "quiz_set", "interactive_exercise", "generated_practice"]);

// Synthesized server-side (explore/page.tsx) — these block ids are never
// real lesson_content_blocks rows, so markStepRead's lookup-by-UUID would
// fail every time (confirmed: it queries a uuid-typed column, so a
// synthetic id like "teaching-explore:HF-MAT-C-09-01" errors, not just
// returns no rows). generated_practice never reaches handleContinue at
// all (it's graded, so completion comes from the widget's own onGraded,
// and advancing uses a separate button that never calls markStepRead) —
// teaching_explore is the one type that's both synthetic AND ungraded, so
// it's the one that actually hit this.
const SYNTHETIC_BLOCK_TYPES = new Set(["generated_practice", "teaching_explore"]);

// Used by `current`'s own check further down (handleContinue's release-
// safety guard) — a video block with no recording yet can never be marked
// done (release-safety preflight §2). The resume initializer below does
// NOT need this: resuming one block past the furthest completed block
// (rather than at the first not-completed one) gets the stuck-video case
// right without a video-specific skip.
function blockIsUnavailableVideo(block: ClientLessonContentBlock): boolean {
  return block.blockType === "video" && block.content.type === "video" && !block.content.videoUrl;
}

export function LessonStepPath({
  blocks,
  initialCompletedIds,
  lessonId,
}: {
  blocks: ClientLessonContentBlock[];
  initialCompletedIds: string[];
  lessonId: string;
}) {
  // Learning-integrity corrective pass, bug #4: resume at the student's
  // actual position instead of always reopening at block 0. Resuming at
  // the first NOT-completed block (by lookup alone) breaks for a lesson's
  // leading video, which never completes by design (release-safety
  // preflight §2, every lesson today) — a fresh student who has completed
  // nothing would get skipped straight past it. Resuming one block past
  // the FURTHEST completed block instead gets both cases right: a fresh
  // student (nothing completed) lands on block 0 same as before, and a
  // student who completed everything reachable after an uncompletable
  // video lands past it, clamped to the last block once nothing remains.
  const [currentIndex, setCurrentIndex] = useState(() => {
    let lastCompleted = -1;
    for (let i = 0; i < blocks.length; i++) {
      if (initialCompletedIds.includes(blocks[i].id)) lastCompleted = i;
    }
    return Math.min(lastCompleted + 1, blocks.length - 1);
  });
  const [completed, setCompleted] = useState<Set<string>>(new Set(initialCompletedIds));
  const [isMarking, setIsMarking] = useState(false);

  const current = blocks[currentIndex];
  const isGraded = GRADED_TYPES.has(current.blockType);
  const isDone = completed.has(current.id);

  function markDone(blockId: string) {
    setCompleted((prev) => new Set(prev).add(blockId));
  }

  // Stable across re-renders while on the same step (identity changes only
  // when current.id changes) — a callback created fresh every render, as
  // `onGraded={() => markDone(current.id)}` inline would be, breaks any
  // consumer that includes it in a useEffect dependency array: the effect
  // refires every render once isComplete is true, each firing causes a
  // setState, which causes a re-render, which recreates the callback —
  // an infinite loop (confirmed live: "Maximum update depth exceeded" from
  // GeneratedTriangleExercise's completion effect before this fix).
  const handleGraded = useCallback(() => markDone(current.id), [current.id]);

  // Release-safety preflight §2 — a video step with no videoUrl yet shows
  // only the "coming soon" placeholder; nothing was actually watched, so
  // it must never be marked read (matches content-block-actions.ts's own
  // server-side rejection of this exact case — this just avoids calling
  // an action known to reject, rather than relying on that rejection).
  const isUnavailableVideo = blockIsUnavailableVideo(current);

  async function handleContinue() {
    if (!isDone) {
      if (SYNTHETIC_BLOCK_TYPES.has(current.blockType) || isUnavailableVideo) {
        if (!isUnavailableVideo) markDone(current.id);
      } else {
        setIsMarking(true);
        try {
          await markStepRead(current.id);
          markDone(current.id);
        } finally {
          setIsMarking(false);
        }
      }
    }
    if (currentIndex < blocks.length - 1) setCurrentIndex(currentIndex + 1);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex gap-2 overflow-x-auto pb-1">
        {blocks.map((block, i) => {
          const Icon = STEP_ICONS[block.blockType] ?? BookOpen;
          const done = completed.has(block.id);
          const isCurrent = i === currentIndex;
          return (
            <button
              key={block.id}
              type="button"
              onClick={() => setCurrentIndex(i)}
              title={block.titleDa ?? undefined}
              className={`flex shrink-0 items-center justify-center rounded-full transition-colors ${
                isCurrent
                  ? "h-10 w-10 bg-brand-600 text-white"
                  : done
                    ? "h-9 w-9 bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300"
                    : "h-9 w-9 bg-neutral-100 text-neutral-400 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700"
              }`}
            >
              {done && !isCurrent ? <Check size={16} /> : <Icon size={isCurrent ? 18 : 16} />}
            </button>
          );
        })}
      </div>

      <Card className="flex flex-col gap-4">
        <StepBody key={current.id} block={current} onGraded={handleGraded} lessonId={lessonId} />
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variant="secondary"
          disabled={currentIndex === 0}
          onClick={() => setCurrentIndex(currentIndex - 1)}
        >
          <ChevronLeft size={15} /> Forrige
        </Button>

        {!isGraded && (
          <Button onClick={handleContinue} isLoading={isMarking}>
            {currentIndex === blocks.length - 1 ? "Afslut" : "Næste"} <ChevronRight size={15} />
          </Button>
        )}

        {isGraded && isDone && currentIndex < blocks.length - 1 && (
          <Button onClick={() => setCurrentIndex(currentIndex + 1)}>
            Næste <ChevronRight size={15} />
          </Button>
        )}
      </div>
    </div>
  );
}

// Exported so ChapterPlayer can render a step's real content inline on the
// chapter page instead of only linking out to this page.
export function StepBody({
  block,
  onGraded,
  lessonId,
}: {
  block: ClientLessonContentBlock;
  onGraded: () => void;
  lessonId: string;
}) {
  const { content } = block;

  switch (content.type) {
    case "text_explanation":
      return (
        <div>
          {block.titleDa && (
            <h2 className="font-display mb-2 text-lg font-bold text-neutral-900 dark:text-white">{block.titleDa}</h2>
          )}
          <p className="leading-relaxed whitespace-pre-wrap text-neutral-700 dark:text-neutral-300">
            {content.bodyDa}
          </p>
        </div>
      );

    case "definition":
      return (
        <div>
          <p className="font-semibold text-neutral-900 dark:text-white">
            <MathText text={content.termDa} />
          </p>
          <p className="mt-1 text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-400">
            <MathText text={content.definitionDa} />
          </p>
        </div>
      );

    case "worked_example":
      return (
        <div>
          <div className="flex items-center gap-2 font-medium text-neutral-900 dark:text-white">
            <Lightbulb size={16} className="text-brand-500" /> {block.titleDa ?? "Løst eksempel"}
          </div>
          <p className="mt-2 text-sm font-medium text-neutral-700 dark:text-neutral-300">
            <MathText text={content.problemDa} />
          </p>
          <div className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-400">
            <MathText text={content.bodyDa} />
          </div>
        </div>
      );

    case "interactive_explore":
      return (
        <div className="flex flex-col gap-2">
          <h2 className="font-medium text-neutral-900 dark:text-white">{block.titleDa ?? "Prøv det selv"}</h2>
          {content.promptDa && <p className="text-sm text-neutral-600 dark:text-neutral-400">{content.promptDa}</p>}
          <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
            <GeoGebraApplet
              appName={content.appName}
              setupCommands={content.setupCommands}
              viewBounds={content.viewBounds}
              showAlgebraInput={content.showAlgebraInput}
              colors={content.colors}
              perspective={content.perspective}
            />
          </div>
        </div>
      );

    case "video":
      return (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="font-medium text-neutral-900 dark:text-white">{block.titleDa ?? "Video"}</h2>
            <span className="text-xs text-neutral-400">{content.durationMinutes} min.</span>
          </div>
          <VideoOrPlaceholder videoUrl={content.videoUrl} titleDa={block.titleDa ?? "Video"} />
        </div>
      );

    case "knowledge_check":
      return <KnowledgeCheckStep blockId={block.id} content={content} onGraded={onGraded} />;

    case "quiz_set":
      return <QuizSetStep blockId={block.id} titleDa={block.titleDa} content={content} onGraded={onGraded} />;

    case "interactive_exercise":
      return <InteractiveExerciseStep blockId={block.id} content={content} onGraded={onGraded} />;

    case "generated_practice": {
      const Widget = DYNAMIC_LESSON_WIDGETS[content.catalogueCode];
      if (!Widget) return null; // approval/widget map got out of sync — fail quietly rather than crash the lesson
      return (
        <div className="flex flex-col gap-2">
          <h2 className="font-medium text-neutral-900 dark:text-white">{block.titleDa ?? "Øv dig"}</h2>
          {content.preview && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
              Forhåndsvisning — denne øvelsestype er ikke godkendt endnu og vises kun til dig som reviewer. Intet
              gemmes, og almindelige elever ser ikke dette trin.
            </p>
          )}
          <PracticeSession
            Widget={Widget}
            catalogueCode={content.catalogueCode}
            onGraded={onGraded}
            preview={content.preview ? { familyId: content.familyId, seed: content.preview.seed } : undefined}
            lessonId={lessonId}
            showDemonstrateLink={!content.preview && isModeAwareWidget(content.catalogueCode)}
          />
        </div>
      );
    }

    case "teaching_explore": {
      const TeachingWidget = TEACHING_MODE_WIDGETS[content.catalogueCode];
      if (!TeachingWidget) return null; // mapping got out of sync — fail quietly rather than crash the lesson
      return (
        <div className="flex flex-col gap-2">
          <h2 className="font-medium text-neutral-900 dark:text-white">{block.titleDa ?? "Udforsk"}</h2>
          <TeachingWidget />
        </div>
      );
    }

    case "summary":
      return (
        <div>
          <div className="flex items-center gap-2 font-medium text-neutral-900 dark:text-white">
            <BookOpen size={16} className="text-brand-500" /> {block.titleDa ?? "Opsummering"}
          </div>
          <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-neutral-600 dark:text-neutral-400">
            {content.bodyDa}
          </p>
        </div>
      );
  }
}
