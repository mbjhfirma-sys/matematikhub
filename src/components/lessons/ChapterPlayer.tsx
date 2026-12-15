"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  Sparkles,
  Users,
  MessageCircle,
  NotebookText,
  Calculator,
  ArrowRight,
} from "lucide-react";
import type { ChapterDetail, AfsnitRow, AfsnitStep } from "@/lib/lessons/chapters";
import { isRequiredStep } from "@/lib/lessons/step-requirements";
import { STEP_ICONS, StepBody } from "@/components/lessons/LessonStepPath";
import { markStepRead } from "@/lib/lessons/content-block-actions";
import { NotesEditor } from "@/components/notes/NotesEditor";
import { LessonDiscuss, type DiscussMessage } from "@/components/lessons/LessonDiscuss";
import { getOrCreateNote } from "@/lib/notes/actions";
import { getLessonDiscussionHistory } from "@/lib/lessons/discuss-actions";
import { getRelatedCalculators } from "@/lib/calculators/related";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

const TYPE_LABELS: Record<string, string> = {
  video: "Video",
  text_explanation: "Læsning",
  definition: "Begreb",
  worked_example: "Eksempel",
  interactive_explore: "Udforsk",
  knowledge_check: "Tjek",
  quiz_set: "Quiz",
  summary: "Opsummering",
  interactive_exercise: "Øvelse",
};

// Grading (and recording it) happens inside StepBody's own
// KnowledgeCheckStep/QuizSetStep/InteractiveExerciseStep/generated_practice
// widget, via onGraded below — these are the only types NOT auto-marked
// "done" just by selecting them.
const GRADED_TYPES = new Set(["knowledge_check", "quiz_set", "interactive_exercise", "generated_practice"]);

// Synthesized server-side (content-blocks.ts's getDynamicActivityStepBlocks)
// — these ids are never real lesson_content_blocks rows, so markStepRead's
// lookup-by-UUID would error on them (same bug already fixed in
// LessonStepPath.tsx — see its own comment). generated_practice never
// reaches the auto-mark-read effect below (it's graded), but
// teaching_explore is both synthetic AND ungraded, so it needs the same
// guard here.
const SYNTHETIC_BLOCK_TYPES = new Set(["generated_practice", "teaching_explore"]);

// A secondary tag under the step's title — only shown when it adds
// information beyond the title itself. A step with no custom titleDa
// already falls back to showing its type label (e.g. "Læsning") as the
// title, so repeating that same word underneath would just look broken.
function stepMeta(step: AfsnitStep): string | null {
  if (step.durationMinutes != null) return `${step.durationMinutes} min`;
  if (step.questionCount != null) return `${step.questionCount} spørgsmål`;
  if (step.titleDa) return TYPE_LABELS[step.blockType] ?? null;
  return null;
}

export function ChapterPlayer({
  chapter,
  initialLessonId,
  initialStepId,
  initialNoteContent,
  initialDiscussHistory,
}: {
  chapter: ChapterDetail;
  initialLessonId: string;
  // Learning-integrity corrective pass: the chapter page now resolves this
  // to the student's actual first not-yet-completed step (findResumePoint
  // in the chapter page route) instead of always the chapter's first step
  // — "chapter resume must offer the correct next activity". Optional only
  // for callers with no resume state to offer (falls back to steps[0]).
  initialStepId?: string | null;
  initialNoteContent: string;
  initialDiscussHistory: DiscussMessage[];
}) {
  // Curriculum-composition directive §3: a group (Afsnit section) can now
  // span several lessons, so "which section is open/selected" (keyed by
  // AfsnitRow.id) and "which lesson's notes/discuss/StepBody are active"
  // (keyed by the SELECTED STEP's own lessonId) are two different things
  // — they only happen to coincide for every non-grouped section, exactly
  // as before this directive.
  const initialGroup = chapter.afsnit.find((a) => a.steps.some((s) => s.lessonId === initialLessonId));
  const [openGroupIds, setOpenGroupIds] = useState<Set<string>>(new Set([initialGroup?.id ?? initialLessonId]));
  const [selectedGroupId, setSelectedGroupId] = useState(initialGroup?.id ?? initialLessonId);
  const [selectedLessonId, setSelectedLessonId] = useState(initialLessonId);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(
    initialStepId ?? initialGroup?.steps[0]?.id ?? null,
  );
  const [sideTab, setSideTab] = useState<"path" | "learners" | "discuss">("path");
  const [stageTab, setStageTab] = useState<"content" | "notes" | "resources">("content");

  const [noteCache, setNoteCache] = useState<Record<string, string>>({ [initialLessonId]: initialNoteContent });
  const [discussCache, setDiscussCache] = useState<Record<string, DiscussMessage[]>>({
    [initialLessonId]: initialDiscussHistory,
  });

  // Single source of truth for "done" from here on — seeded from the
  // server, then kept current locally as the student reads/answers steps
  // right here on the page, without a full reload.
  const [completedStepIds, setCompletedStepIds] = useState<Set<string>>(
    () => new Set(chapter.afsnit.flatMap((a) => a.steps.filter((s) => s.completed).map((s) => s.id))),
  );

  const selectedAfsnitForEffect = chapter.afsnit.find((a) => a.id === selectedGroupId);
  useEffect(() => {
    const step = selectedAfsnitForEffect?.steps.find((s) => s.id === selectedStepId);
    if (!step || GRADED_TYPES.has(step.blockType) || completedStepIds.has(step.id)) return;
    // Release-safety preflight §2 — "unavailable videos do not receive
    // misleading watched credit." This effect marks a step "viewed" the
    // moment it's merely selected, with no explicit continue click —
    // without this guard, just opening an unauthored video step (no
    // videoUrl yet, only the "coming soon" placeholder) would mark it
    // watched. Matches content-block-actions.ts's own server-side
    // rejection of this exact case.
    if (step.blockType === "video" && !step.videoUrl) return;
    let cancelled = false;
    // Synthetic steps (teaching_explore) have no real lesson_content_blocks
    // row to persist a completion against — mark "viewed" locally only,
    // the same way the equivalent generated_practice step's own onGraded
    // callback already does, rather than calling the DB-backed
    // markStepRead with an id it was never meant to receive. Deferred
    // through a resolved microtask (not called synchronously in the
    // effect body) for the same reason the real markStepRead branch below
    // already is — avoids the cascading-render anti-pattern.
    const markLocallyDone = SYNTHETIC_BLOCK_TYPES.has(step.blockType) ? Promise.resolve() : markStepRead(step.id);
    markLocallyDone.then(() => {
      if (!cancelled) setCompletedStepIds((prev) => new Set(prev).add(step.id));
    });
    return () => {
      cancelled = true;
    };
  }, [selectedStepId, selectedAfsnitForEffect, completedStepIds]);

  useEffect(() => {
    if (stageTab !== "notes" || noteCache[selectedLessonId] !== undefined) return;
    let cancelled = false;
    getOrCreateNote(selectedLessonId).then((note) => {
      if (!cancelled) setNoteCache((c) => ({ ...c, [selectedLessonId]: note.content }));
    });
    return () => {
      cancelled = true;
    };
  }, [selectedLessonId, stageTab, noteCache]);

  useEffect(() => {
    if (sideTab !== "discuss" || discussCache[selectedLessonId] !== undefined) return;
    let cancelled = false;
    getLessonDiscussionHistory(selectedLessonId).then((history) => {
      if (!cancelled) setDiscussCache((c) => ({ ...c, [selectedLessonId]: history }));
    });
    return () => {
      cancelled = true;
    };
  }, [selectedLessonId, sideTab, discussCache]);

  // Learning-integrity corrective pass: the server's own chapter.completionPercent
  // (chapters.ts) excludes teaching_explore and a reviewer-only preview
  // generated_practice from its denominator, but DOES count a REQUIRED
  // generated_practice step (UNIFIED LEARNING EXPERIENCE directive §7 —
  // "required practice counts exactly once toward completion"). This
  // progress bar previously used a blanket SYNTHETIC_BLOCK_TYPES exclusion
  // instead (a real frontend/server calculation mismatch, dropping a
  // required practice step from Y entirely): fixed by reusing the server's
  // own `isRequiredStep` here too, so the two completion numbers agree
  // wherever both are shown.
  const realSteps = chapter.afsnit.flatMap((a) => a.steps.filter(isRequiredStep));
  const totalSteps = realSteps.length;
  const completedSteps = realSteps.filter((s) => completedStepIds.has(s.id)).length;
  const progressPercent = totalSteps > 0 ? Math.round((completedSteps / totalSteps) * 100) : 0;
  // Bug #2 of the same pass: "Kapitel gennemført" was gated only on
  // `canAdvancePastSelected`, which only ever looks at the SELECTED step —
  // true for any ungraded step regardless of position, so clicking
  // straight to the chapter's last step while skipping an earlier
  // required (and not yet done) practice step showed this anyway. Gate it
  // on every required step across the whole chapter being done instead.
  const allRequiredStepsDone = totalSteps > 0 && completedSteps === totalSteps;

  const selectedAfsnit = chapter.afsnit.find((a) => a.id === selectedGroupId) ?? chapter.afsnit[0];
  const selectedStep = selectedAfsnit?.steps.find((s) => s.id === selectedStepId) ?? selectedAfsnit?.steps[0] ?? null;

  // Known render-loop defect (ledger's own "Known Limitations Backlog" #11):
  // an inline `() => setCompletedStepIds(...)` closure here is a fresh
  // function on every render, so a generated-exercise widget's own
  // `useEffect(() => { if (isComplete) onGraded?.(); }, [isComplete, onGraded])`
  // re-fires every time THIS component re-renders, even long after the step
  // was already marked complete — a real (capped, non-crashing) "Maximum
  // update depth exceeded" loop. Fixed two ways at once: `useCallback` keyed
  // on the step id keeps the SAME function reference across renders where
  // the selected step hasn't changed, and the updater itself is idempotent
  // (returns the same Set instance, not just an equal one, when the id is
  // already present) — React bails out of re-rendering entirely on an
  // Object.is-equal state value, which stops the loop even if some other
  // caller ever invokes this callback repeatedly for an already-complete step.
  const stepIdForGrading = selectedStep?.id;
  const handleStepGraded = useCallback(() => {
    if (!stepIdForGrading) return;
    setCompletedStepIds((prev) => (prev.has(stepIdForGrading) ? prev : new Set(prev).add(stepIdForGrading)));
  }, [stepIdForGrading]);

  // Flattened across all afsnit, in order — lets "Forrige"/"Næste" walk
  // straight through the whole chapter, crossing from one afsnit's last step
  // into the next afsnit's first step, instead of stopping at afsnit edges.
  const flatSteps = chapter.afsnit.flatMap((a) => a.steps.map((s) => ({ groupId: a.id, lessonId: s.lessonId, stepId: s.id })));
  const currentFlatIndex = selectedStep
    ? flatSteps.findIndex((s) => s.groupId === selectedGroupId && s.stepId === selectedStep.id)
    : -1;
  const prevFlatStep = currentFlatIndex > 0 ? flatSteps[currentFlatIndex - 1] : null;
  const nextFlatStep =
    currentFlatIndex >= 0 && currentFlatIndex < flatSteps.length - 1 ? flatSteps[currentFlatIndex + 1] : null;
  // Graded steps gate "Næste" until answered — mirrors LessonStepPath's own
  // Forrige/Næste bar, so a quiz can't be skipped past unanswered.
  const canAdvancePastSelected = !selectedStep || !GRADED_TYPES.has(selectedStep.blockType) || completedStepIds.has(selectedStep.id);

  function toggleGroup(groupId: string) {
    setOpenGroupIds((prev) => {
      const next = new Set(prev);
      if (next.has(groupId)) next.delete(groupId);
      else next.add(groupId);
      return next;
    });
  }

  function selectStep(groupId: string, lessonId: string, stepId: string) {
    setSelectedGroupId(groupId);
    setSelectedLessonId(lessonId);
    setSelectedStepId(stepId);
    setOpenGroupIds((prev) => new Set(prev).add(groupId));
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr] lg:items-start">
      {/* ---------- sidebar: progress + Sti/Elever/Diskussion ---------- */}
      <Card className="flex min-w-0 flex-col gap-0 p-0">
        <div className="p-5">
          <h2 className="font-display text-base font-bold text-neutral-900 dark:text-white">Kapitelindhold</h2>

          <div className="mt-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm font-medium text-neutral-700 dark:text-neutral-200">Din fremgang</span>
              <span className="text-xs text-neutral-400">
                {completedSteps} af {totalSteps} trin
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${progressPercent}%` }} />
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs">
              <span className="text-neutral-400">{progressPercent}% gennemført</span>
              {chapter.performancePercent !== null && (
                <span className="flex items-center gap-1 text-neutral-500">
                  <Sparkles size={12} className="text-brand-500" /> {chapter.performancePercent}% rigtige
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-5 border-b border-neutral-200 px-5 dark:border-neutral-800">
          {(["path", "learners", "discuss"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setSideTab(tab)}
              className={`-mb-px border-b-2 pb-2.5 text-sm font-medium transition-colors ${
                sideTab === tab
                  ? "border-brand-600 text-neutral-900 dark:text-white"
                  : "border-transparent text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
              }`}
            >
              {tab === "path" ? "Sti" : tab === "learners" ? "Elever" : "Diskussion"}
            </button>
          ))}
        </div>

        <div className="max-h-[560px] overflow-y-auto p-2">
          {sideTab === "path" && (
            <div>
              {chapter.afsnit.map((afsnit, i) => (
                <AfsnitAccordion
                  key={afsnit.id}
                  index={i}
                  afsnit={afsnit}
                  isOpen={openGroupIds.has(afsnit.id)}
                  onToggle={() => toggleGroup(afsnit.id)}
                  selectedStepId={selectedGroupId === afsnit.id ? selectedStepId : null}
                  onSelectStep={(lessonId, stepId) => selectStep(afsnit.id, lessonId, stepId)}
                  completedStepIds={completedStepIds}
                />
              ))}
            </div>
          )}

          {sideTab === "learners" && (
            <EmptyState
              icon={Users}
              title="Ingen delt klasseoversigt endnu"
              body="MatematikHub er bygget til selvstændigt arbejde — der er ikke en social elevliste her endnu."
            />
          )}

          {sideTab === "discuss" &&
            (discussCache[selectedLessonId] !== undefined ? (
              <div className="p-3">
                <LessonDiscuss
                  key={selectedLessonId}
                  lessonId={selectedLessonId}
                  lessonTitle={selectedAfsnit?.titleDa ?? ""}
                  initialHistory={discussCache[selectedLessonId]}
                />
              </div>
            ) : (
              <p className="p-5 text-sm text-neutral-400">Henter…</p>
            ))}
        </div>
      </Card>

      {/* ---------- stage: selected step preview + Indhold/Noter/Ressourcer ---------- */}
      <div className="flex min-w-0 flex-col gap-4">
        {selectedAfsnit && selectedStep ? (
          <>
            {/* Learning-experience directive §4/§7 ("understanding
                objectives" as part of the student journey; "clear learning
                objectives"): objectiveDa is real, already-authored lesson
                data (chapters.ts's AfsnitRow), just never surfaced to the
                student before this — no new content was written for it. */}
            <div>
              <h2 className="font-display text-base font-semibold text-neutral-900 dark:text-white">
                {selectedAfsnit.titleDa}
              </h2>
              {selectedAfsnit.objectiveDa && (
                <p className="mt-0.5 text-sm text-neutral-500 dark:text-neutral-400">{selectedAfsnit.objectiveDa}</p>
              )}
            </div>

            <div className="flex gap-1 rounded-lg bg-neutral-100 p-1 dark:bg-neutral-900" style={{ width: "fit-content" }}>
              {(["content", "notes", "resources"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStageTab(tab)}
                  className={`rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${
                    stageTab === tab
                      ? "bg-white text-neutral-900 shadow-sm dark:bg-neutral-800 dark:text-white"
                      : "text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300"
                  }`}
                >
                  {tab === "content" ? "Indhold" : tab === "notes" ? "Noter" : "Ressourcer"}
                </button>
              ))}
            </div>

            {stageTab === "content" && (
              <>
                <Card>
                  <StepBody key={selectedStep.id} block={selectedStep} onGraded={handleStepGraded} lessonId={selectedLessonId} />
                </Card>

                <div className="flex items-center justify-between">
                  <Button
                    variant="secondary"
                    disabled={!prevFlatStep}
                    onClick={() => prevFlatStep && selectStep(prevFlatStep.groupId, prevFlatStep.lessonId, prevFlatStep.stepId)}
                  >
                    <ChevronLeft size={15} /> Forrige
                  </Button>

                  {nextFlatStep ? (
                    canAdvancePastSelected && (
                      <Button onClick={() => selectStep(nextFlatStep.groupId, nextFlatStep.lessonId, nextFlatStep.stepId)}>
                        Næste <ChevronRight size={15} />
                      </Button>
                    )
                  ) : (
                    allRequiredStepsDone && (
                      <span className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
                        <CheckCircle2 size={15} /> Kapitel gennemført
                      </span>
                    )
                  )}
                </div>
              </>
            )}

            {stageTab === "notes" &&
              (noteCache[selectedLessonId] !== undefined ? (
                <NotesEditor key={selectedLessonId} lessonId={selectedLessonId} initialContent={noteCache[selectedLessonId]} />
              ) : (
                <Card>
                  <p className="text-sm text-neutral-400">Henter…</p>
                </Card>
              ))}

            {stageTab === "resources" && <ResourcesPanel afsnit={selectedAfsnit} />}
          </>
        ) : (
          <EmptyState icon={MessageCircle} title="Ingen afsnit i dette kapitel endnu" />
        )}
      </div>
    </div>
  );
}

function AfsnitAccordion({
  index,
  afsnit,
  isOpen,
  onToggle,
  selectedStepId,
  onSelectStep,
  completedStepIds,
}: {
  index: number;
  afsnit: AfsnitRow;
  isOpen: boolean;
  onToggle: () => void;
  selectedStepId: string | null;
  onSelectStep: (lessonId: string, stepId: string) => void;
  completedStepIds: Set<string>;
}) {
  return (
    <div className="border-b border-neutral-100 last:border-b-0 dark:border-neutral-800/60">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center gap-2.5 px-3 py-3 text-left"
      >
        <ChevronDown
          size={15}
          className={`shrink-0 text-neutral-400 transition-transform ${isOpen ? "rotate-180" : ""}`}
        />
        {/* Release-safety preflight §2 — a flex child needs min-w-0 for
            `truncate` to actually shrink below the title's natural width
            (the same `min-w-0 flex-1` idiom the step buttons below already
            use). This alone wasn't the full fix for the mobile overflow —
            see the `min-w-0` added to this card and the main-content panel
            at the grid level above, which is what actually stopped a long
            title's unbreakable text from widening the whole grid track. */}
        <span className="min-w-0 flex-1 truncate text-sm font-semibold text-neutral-900 dark:text-white">
          {String(index + 1).padStart(2, "0")} {afsnit.titleDa}
        </span>
        <span className="shrink-0 text-xs text-neutral-400">{afsnit.steps.length} trin</span>
      </button>

      {isOpen && (
        <div className="pb-2">
          {afsnit.steps.map((step) => {
            const Icon = STEP_ICONS[step.blockType] ?? CheckCircle2;
            const isCurrent = step.id === selectedStepId;
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onSelectStep(step.lessonId, step.id)}
                className={`flex w-full items-center gap-2.5 border-l-[3px] px-3 py-2 pl-4 text-left ${
                  isCurrent
                    ? "border-brand-600 bg-brand-50 dark:bg-brand-900/30"
                    : "border-transparent hover:bg-neutral-50 dark:hover:bg-neutral-900"
                }`}
              >
                {completedStepIds.has(step.id) ? (
                  <CheckCircle2 size={15} className="shrink-0 text-emerald-500" />
                ) : (
                  <Icon size={15} className={`shrink-0 ${isCurrent ? "text-brand-600" : "text-neutral-400"}`} />
                )}
                <span className="min-w-0 flex-1">
                  <span
                    className={`block truncate text-sm ${isCurrent ? "font-medium text-brand-700 dark:text-brand-300" : "text-neutral-700 dark:text-neutral-300"}`}
                  >
                    {step.titleDa ?? TYPE_LABELS[step.blockType]}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-neutral-400">
                    {step.durationMinutes != null && <Clock size={10} />}
                    {stepMeta(step)}
                  </span>
                </span>
              </button>
            );
          })}

          {/* Exercises (knowledge_check/quiz_set) are steps in the list
              above and are answered right here in the stage — no hand-off
              to a separate Practise/Demonstrate page. Written-practice
              lessons (Q01/Q03-style) are the one exception: that response
              form only exists on its own /respond page. */}
          {afsnit.isWrittenPractice && (
            <div className="mt-1 flex flex-col gap-0.5 px-3">
              <Link
                href={`/lessons/${afsnit.lessonId}/respond`}
                className="rounded-md px-1 py-1.5 text-xs font-medium text-brand-600 hover:underline dark:text-brand-300"
              >
                Besvar opgaven →
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function ResourcesPanel({ afsnit }: { afsnit: AfsnitRow }) {
  const calculators = getRelatedCalculators(afsnit.catalogueCode);
  if (calculators.length === 0) {
    return (
      <EmptyState
        icon={Calculator}
        title="Ingen ressourcer tilknyttet endnu"
        body="Lommeregnere, der er relevante for dette afsnit, vises her, når de er koblet til."
      />
    );
  }
  return (
    <Card className="flex flex-col gap-2">
      <p className="flex items-center gap-2 text-sm font-medium text-neutral-700 dark:text-neutral-200">
        <NotebookText size={15} className="text-brand-500" /> Tjek dine svar med
      </p>
      {calculators.map((calc) => (
        <Link
          key={calc.slug}
          href={`/calculators/${calc.slug}`}
          className="flex items-center justify-between rounded-lg border border-neutral-200 px-3 py-2.5 text-sm hover:border-brand-200 dark:border-neutral-800"
        >
          <span>
            <span className="block font-medium text-neutral-900 dark:text-white">{calc.titleDa}</span>
            <span className="block text-xs text-neutral-500">{calc.descriptionDa}</span>
          </span>
          <ArrowRight size={14} className="shrink-0 text-neutral-300" />
        </Link>
      ))}
    </Card>
  );
}
