"use client";

import { useEffect, useState, type ReactNode, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";
import { CheckCircle2, XCircle, ChevronUp, ChevronDown, GripVertical } from "lucide-react";
import { submitInteractiveExercise } from "@/lib/lessons/content-block-actions";
import type { ClientLessonContentBlockContent, InteractiveExerciseResult } from "@/lib/lessons/content-blocks";
import type { NumberSetOption } from "@/lib/db/schema";
import type { GradedResult } from "@/components/lessons/GradedBlockSteps";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";

// mathlive's SSR bundle doesn't export MathfieldElement (confirmed by a
// real build error: "Export MathfieldElement doesn't exist in target
// module... mathlive-ssr.min.mjs") — any component that imports it must
// never be part of the server-rendered bundle, only loaded client-side.
const EquationStepsExercise = dynamic(
  () => import("@/components/lessons/EquationStepsExercise").then((m) => m.EquationStepsExercise),
  { ssr: false },
);
const StructuredTaskExercise = dynamic(
  () => import("@/components/lessons/StructuredTaskExercise").then((m) => m.StructuredTaskExercise),
  { ssr: false },
);
// GeoGebraApplet itself doesn't import anything SSR-incompatible, but it's
// still browser-only by nature (injects a <script> tag, needs a real DOM) —
// deferred the same way, consistent with the other exercise kinds here.
const GraphTaskExercise = dynamic(
  () => import("@/components/lessons/GraphTaskExercise").then((m) => m.GraphTaskExercise),
  { ssr: false },
);
const TriangleTaskExercise = dynamic(
  () => import("@/components/lessons/TriangleTaskExercise").then((m) => m.TriangleTaskExercise),
  { ssr: false },
);
// Nothing here is SSR-incompatible (no mathlive/GeoGebra) — deferred anyway
// purely for consistency with every other exercise kind in this dispatcher.
const StatisticsTaskExercise = dynamic(
  () => import("@/components/lessons/StatisticsTaskExercise").then((m) => m.StatisticsTaskExercise),
  { ssr: false },
);
const ProbabilityTaskExercise = dynamic(
  () => import("@/components/lessons/ProbabilityTaskExercise").then((m) => m.ProbabilityTaskExercise),
  { ssr: false },
);

type ExerciseContent = Extract<ClientLessonContentBlockContent, { type: "interactive_exercise" }>;

// Dispatches on the interaction kind, not the block type — six very
// different UIs sharing one grading/completion pipeline
// (content-block-actions.ts's submitInteractiveExercise) and one onGraded
// contract, same as KnowledgeCheckStep/QuizSetStep in GradedBlockSteps.tsx.
export function InteractiveExerciseStep({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: ExerciseContent;
  onGraded: (result: GradedResult) => void;
}) {
  switch (content.kind) {
    case "set_membership":
      return <SetMembershipExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "visual_choice":
      return <VisualChoiceExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "card_select":
      return <CardSelectExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "sentence_completion":
      return <SentenceCompletionExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "classification":
      return <ClassificationExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "ordering":
      return <OrderingExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "equation_steps":
      return <EquationStepsExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "structured_task":
      return <StructuredTaskExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "graph_task":
      return <GraphTaskExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "triangle_task":
      return <TriangleTaskExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "statistics_task":
      return <StatisticsTaskExercise blockId={blockId} content={content} onGraded={onGraded} />;
    case "probability_task":
      return <ProbabilityTaskExercise blockId={blockId} content={content} onGraded={onGraded} />;
  }
}

// ---------- shared pieces ----------

function activateOnEnter(e: KeyboardEvent, fn: () => void) {
  if (e.key === "Enter" || e.key === " ") {
    e.preventDefault();
    fn();
  }
}

function optionButtonClass(isSelected: boolean) {
  return `rounded-lg border p-3 text-left text-sm transition-colors disabled:opacity-60 ${
    isSelected
      ? "border-brand-400 bg-brand-50 dark:border-brand-700 dark:bg-brand-900/30"
      : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
  }`;
}

// Purely decorative (aria-hidden) — the real interactive/accessible surface
// is the legend rows in SetMembershipPicker below. Nesting via fixed-size
// circles (not content-sized boxes) keeps them true circles regardless of
// label length.
const RING_SIZES = [184, 138, 92, 46];

function NestedCircles({
  sets,
  selectedId,
  chipLabel,
  celebrate,
}: {
  sets: NumberSetOption[];
  selectedId: string | null;
  chipLabel?: string;
  celebrate?: boolean;
}) {
  function renderRing(index: number): ReactNode {
    const set = sets[index];
    const size = RING_SIZES[index] ?? RING_SIZES[RING_SIZES.length - 1] * 0.6;
    const isSelected = selectedId === set.id;
    return (
      <div
        style={{ width: size, height: size }}
        className={`relative flex items-center justify-center rounded-full border-2 transition-colors ${
          celebrate
            ? "border-emerald-400 bg-emerald-50/70 dark:border-emerald-700 dark:bg-emerald-950/30"
            : isSelected
              ? "border-brand-500 bg-brand-100/70 dark:border-brand-600 dark:bg-brand-900/40"
              : "border-neutral-300 dark:border-neutral-700"
        }`}
      >
        {isSelected && chipLabel && (
          <span className="absolute -top-2.5 right-1/4 rounded-full bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold text-white shadow-sm">
            {chipLabel}
          </span>
        )}
        {index < sets.length - 1 && renderRing(index + 1)}
      </div>
    );
  }
  return (
    <div
      aria-hidden="true"
      className="flex shrink-0 items-center justify-center"
      style={{ width: RING_SIZES[0], height: RING_SIZES[0] }}
    >
      {renderRing(0)}
    </div>
  );
}

// Shared by Ex1 (pick the smallest set containing a number — onSelect wired
// up, interactive) and Ex6's completed-hierarchy animation (onSelect
// omitted, purely a celebratory recap). `sets` is ordered outermost → innermost.
function SetMembershipPicker({
  sets,
  selectedId,
  onSelect,
  locked,
  chipLabel,
  celebrate,
}: {
  sets: NumberSetOption[];
  selectedId: string | null;
  onSelect?: (id: string) => void;
  locked?: boolean;
  chipLabel?: string;
  celebrate?: boolean;
}) {
  const interactive = !!onSelect && !locked;
  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:justify-center">
      <NestedCircles sets={sets} selectedId={selectedId} chipLabel={chipLabel} celebrate={celebrate} />
      <div className="flex flex-col gap-2">
        {sets.map((set) => {
          const isSelected = selectedId === set.id;
          return (
            <div
              key={set.id}
              role={interactive ? "button" : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-pressed={interactive ? isSelected : undefined}
              onClick={interactive ? () => onSelect!(set.id) : undefined}
              onKeyDown={interactive ? (e) => activateOnEnter(e, () => onSelect!(set.id)) : undefined}
              onDragOver={interactive ? (e) => e.preventDefault() : undefined}
              onDrop={
                interactive
                  ? (e) => {
                      e.preventDefault();
                      onSelect!(set.id);
                    }
                  : undefined
              }
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm transition-colors ${
                interactive ? "cursor-pointer hover:border-brand-300 dark:hover:border-brand-700" : ""
              } ${
                isSelected
                  ? "border-brand-500 bg-brand-50 dark:border-brand-700 dark:bg-brand-900/30"
                  : "border-neutral-200 dark:border-neutral-800"
              }`}
            >
              <span className="text-base font-semibold text-brand-600 dark:text-brand-300">{set.symbolDa}</span>
              <span className="text-neutral-700 dark:text-neutral-300">{set.nameDa}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DiagonalSquare() {
  const [drawn, setDrawn] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setDrawn(true), 120);
    return () => clearTimeout(t);
  }, []);
  return (
    <svg
      viewBox="0 0 140 140"
      className="h-36 w-36 shrink-0"
      role="img"
      aria-label="Kvadrat med sidelængde 1 og en diagonal med længden kvadratroden af 2"
    >
      <rect
        x="20"
        y="20"
        width="100"
        height="100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="text-neutral-300 dark:text-neutral-600"
      />
      <text x="70" y="13" textAnchor="middle" className="fill-neutral-500 text-[10px] dark:fill-neutral-400">
        1
      </text>
      <text x="9" y="74" textAnchor="middle" className="fill-neutral-500 text-[10px] dark:fill-neutral-400">
        1
      </text>
      <line
        x1="20"
        y1="20"
        x2="120"
        y2="120"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={142}
        strokeDashoffset={drawn ? 0 : 142}
        style={{ transition: "stroke-dashoffset 1.1s ease" }}
        className="text-brand-600 dark:text-brand-400"
      />
      <text x="80" y="62" textAnchor="middle" className="fill-brand-700 text-xs font-semibold dark:fill-brand-300">
        √2
      </text>
    </svg>
  );
}

// ---------- Exercise 1 — smallest number set (drag/tap-to-place) ----------

function SetMembershipExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Extract<ExerciseContent, { kind: "set_membership" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Extract<InteractiveExerciseResult, { kind: "set_membership" }> | null>(null);
  const locked = result?.isCorrect === true;

  async function handleSubmit() {
    if (!selectedSetId) return;
    setIsSubmitting(true);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "set_membership", selectedSetId });
      if (res.kind !== "set_membership") return;
      setResult(res);
      if (res.isCorrect) onGraded({ correctCount: 1, totalCount: 1 });
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleSelect(id: string) {
    setSelectedSetId(id);
    setResult(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Træk og placér" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>

      <div
        draggable={!locked}
        onDragStart={(e) => e.dataTransfer.setData("text/plain", content.numberLabel)}
        className="inline-flex w-fit cursor-grab items-center justify-center rounded-full bg-brand-600 px-5 py-2.5 text-lg font-bold text-white shadow-sm active:cursor-grabbing"
      >
        {content.numberLabel}
      </div>
      <p className="text-xs text-neutral-400">
        Træk tallet over i den rigtige mængde, eller tryk/klik direkte på mængden.
      </p>

      <SetMembershipPicker
        sets={content.sets}
        selectedId={selectedSetId}
        onSelect={locked ? undefined : handleSelect}
        locked={locked}
        chipLabel={content.numberLabel}
      />

      {result && <FeedbackLine isCorrect={result.isCorrect} text={result.explanationDa} />}
      <HintBlock hints={[content.hintDa]} />
      {!locked && (
        <Button onClick={handleSubmit} disabled={!selectedSetId} isLoading={isSubmitting} className="self-start">
          Tjek svar
        </Button>
      )}
    </div>
  );
}

// ---------- Exercise 2 — why is √2 irrational (visual + MC) ----------

function VisualChoiceExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Extract<ExerciseContent, { kind: "visual_choice" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Extract<InteractiveExerciseResult, { kind: "visual_choice" }> | null>(null);
  const locked = result?.isCorrect === true;

  async function handleSubmit() {
    if (!selectedId) return;
    setIsSubmitting(true);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "visual_choice", selectedOptionId: selectedId });
      if (res.kind !== "visual_choice") return;
      setResult(res);
      if (res.isCorrect) onGraded({ correctCount: 1, totalCount: 1 });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Udforsk og vælg" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>

      <div className="flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <DiagonalSquare />
        <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{content.discoveryDa}</p>
      </div>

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
              className={optionButtonClass(isSelected)}
            >
              {option.textDa}
            </button>
          );
        })}
      </div>

      {result && <FeedbackLine isCorrect={result.isCorrect} text={result.explanationDa} />}
      <HintBlock hints={[content.hintDa]} />
      {!locked && (
        <Button onClick={handleSubmit} disabled={!selectedId} isLoading={isSubmitting} className="self-start">
          Tjek svar
        </Button>
      )}
    </div>
  );
}

// ---------- Exercise 3 — smallest set containing ½ (cards) ----------

function CardSelectExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Extract<ExerciseContent, { kind: "card_select" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Extract<InteractiveExerciseResult, { kind: "card_select" }> | null>(null);
  const locked = result?.isCorrect === true;

  async function handleSubmit() {
    if (!selectedId) return;
    setIsSubmitting(true);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "card_select", selectedCardId: selectedId });
      if (res.kind !== "card_select") return;
      setResult(res);
      if (res.isCorrect) onGraded({ correctCount: 1, totalCount: 1 });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Vælg mængde" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {content.cards.map((card) => {
          const isSelected = selectedId === card.id;
          return (
            <button
              key={card.id}
              type="button"
              disabled={locked}
              onClick={() => {
                setSelectedId(card.id);
                setResult(null);
              }}
              className={`flex flex-col items-center gap-1 rounded-xl border p-4 text-center transition-colors disabled:opacity-60 ${
                isSelected
                  ? "border-brand-400 bg-brand-50 dark:border-brand-700 dark:bg-brand-900/30"
                  : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
              }`}
            >
              <span className="text-2xl font-bold text-brand-600 dark:text-brand-300">{card.symbolDa}</span>
              <span className="text-xs text-neutral-500 dark:text-neutral-400">{card.nameDa}</span>
            </button>
          );
        })}
      </div>

      {result && <FeedbackLine isCorrect={result.isCorrect} text={result.explanationDa} />}
      <HintBlock hints={[content.hintDa]} />
      {!locked && (
        <Button onClick={handleSubmit} disabled={!selectedId} isLoading={isSubmitting} className="self-start">
          Tjek svar
        </Button>
      )}
    </div>
  );
}

// ---------- Exercise 4 — explain −3 (sentence completion) ----------

function SentenceCompletionExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Extract<ExerciseContent, { kind: "sentence_completion" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Extract<InteractiveExerciseResult, { kind: "sentence_completion" }> | null>(
    null,
  );
  const locked = result?.isCorrect === true;
  const allChosen = content.sentences.every((s) => selections[s.id]);

  async function handleSubmit() {
    if (!allChosen) return;
    setIsSubmitting(true);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "sentence_completion", selections });
      if (res.kind !== "sentence_completion") return;
      setResult(res);
      if (res.isCorrect) onGraded({ correctCount: content.sentences.length, totalCount: content.sentences.length });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Fuldfør sætningerne" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>

      <div className="flex flex-col gap-3">
        {content.sentences.map((sentence) => {
          const sentenceResult = result?.perSentence[sentence.id];
          return (
            <div key={sentence.id} className="flex flex-col gap-1.5">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                {sentence.prefixDa}{" "}
                <select
                  disabled={locked}
                  value={selections[sentence.id] ?? ""}
                  onChange={(e) => {
                    setSelections((prev) => ({ ...prev, [sentence.id]: e.target.value }));
                    setResult(null);
                  }}
                  className="mx-1 rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                >
                  <option value="" disabled>
                    — vælg —
                  </option>
                  {sentence.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.textDa}
                    </option>
                  ))}
                </select>
                {sentence.suffixDa}
              </p>
              {sentenceResult && <FeedbackLine isCorrect={sentenceResult.isCorrect} text={sentenceResult.explanationDa} />}
            </div>
          );
        })}
      </div>

      <HintBlock hints={[content.hintDa]} />
      {!locked && (
        <Button onClick={handleSubmit} disabled={!allChosen} isLoading={isSubmitting} className="self-start">
          Tjek svar
        </Button>
      )}
    </div>
  );
}

// ---------- Exercise 5 — classify three numbers (table) ----------

function ClassificationExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Extract<ExerciseContent, { kind: "classification" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const [selections, setSelections] = useState<Record<string, string>>({});
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Extract<InteractiveExerciseResult, { kind: "classification" }> | null>(null);
  const locked = result?.isCorrect === true;
  const allChosen = content.items.every((i) => selections[i.id]);

  async function handleSubmit() {
    if (!allChosen) return;
    setIsSubmitting(true);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "classification", selections });
      if (res.kind !== "classification") return;
      setResult(res);
      if (res.isCorrect) onGraded({ correctCount: content.items.length, totalCount: content.items.length });
    } finally {
      setIsSubmitting(false);
    }
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Klassificér" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>

      <div className="flex flex-col gap-2">
        {content.items.map((item) => {
          const itemResult = result?.perItem[item.id];
          const isExpanded = expandedIds.has(item.id);
          return (
            <div key={item.id} className="rounded-lg border border-neutral-200 p-3 dark:border-neutral-800">
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-16 shrink-0 font-medium text-neutral-900 dark:text-white">{item.labelDa}</span>
                <select
                  disabled={locked}
                  value={selections[item.id] ?? ""}
                  onChange={(e) => {
                    setSelections((prev) => ({ ...prev, [item.id]: e.target.value }));
                    setResult(null);
                  }}
                  className="rounded-md border border-neutral-300 bg-white px-2 py-1 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                >
                  <option value="" disabled>
                    — vælg mængde —
                  </option>
                  {content.sets.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.symbolDa} {s.nameDa}
                    </option>
                  ))}
                </select>

                {itemResult && (
                  <button
                    type="button"
                    onClick={() => toggleExpanded(item.id)}
                    className={`ml-auto flex items-center gap-1 text-xs font-medium ${
                      itemResult.isCorrect
                        ? "text-emerald-600 dark:text-emerald-400"
                        : "text-amber-600 dark:text-amber-400"
                    }`}
                  >
                    {itemResult.isCorrect ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                    {isExpanded ? "Skjul forklaring" : "Vis forklaring"}
                  </button>
                )}
              </div>
              {itemResult && isExpanded && (
                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">{itemResult.explanationDa}</p>
              )}
            </div>
          );
        })}
      </div>

      <HintBlock hints={[content.hintDa]} />
      {!locked && (
        <Button onClick={handleSubmit} disabled={!allChosen} isLoading={isSubmitting} className="self-start">
          Tjek svar
        </Button>
      )}
    </div>
  );
}

// ---------- Exercise 6 — order the number sets (drag ordering) ----------

function OrderingExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Extract<ExerciseContent, { kind: "ordering" }>;
  onGraded: (result: GradedResult) => void;
}) {
  const [order, setOrder] = useState<string[]>(content.initialOrder);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<Extract<InteractiveExerciseResult, { kind: "ordering" }> | null>(null);
  const locked = result?.isCorrect === true;
  const itemsById = new Map(content.items.map((i) => [i.id, i]));

  function move(index: number, direction: -1 | 1) {
    if (locked) return;
    const target = index + direction;
    if (target < 0 || target >= order.length) return;
    const next = [...order];
    [next[index], next[target]] = [next[target], next[index]];
    setOrder(next);
    setResult(null);
  }

  function reorderTo(targetIndex: number) {
    if (locked || dragIndex === null || dragIndex === targetIndex) return;
    const next = [...order];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    setOrder(next);
    setResult(null);
    setDragIndex(null);
  }

  async function handleSubmit() {
    setIsSubmitting(true);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "ordering", order });
      if (res.kind !== "ordering") return;
      setResult(res);
      if (res.isCorrect) onGraded({ correctCount: 1, totalCount: 1 });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Sæt i rækkefølge" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>

      <ol className="flex flex-col gap-2">
        {order.map((id, index) => {
          const item = itemsById.get(id);
          if (!item) return null;
          return (
            <li
              key={id}
              draggable={!locked}
              onDragStart={() => setDragIndex(index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => reorderTo(index)}
              className={`flex items-center gap-3 rounded-lg border p-3 transition-colors ${
                locked
                  ? "border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950/30"
                  : "border-neutral-200 dark:border-neutral-800"
              }`}
            >
              <GripVertical size={15} className="shrink-0 cursor-grab text-neutral-300 dark:text-neutral-600" />
              <span className="flex-1 text-sm text-neutral-800 dark:text-neutral-200">
                <span className="mr-2 text-base font-semibold text-brand-600 dark:text-brand-300">
                  {item.symbolDa}
                </span>
                {item.nameDa}
              </span>
              {!locked && (
                <div className="flex gap-1">
                  <button
                    type="button"
                    aria-label="Flyt op"
                    disabled={index === 0}
                    onClick={() => move(index, -1)}
                    className="rounded p-1 text-neutral-400 hover:text-neutral-700 disabled:opacity-30 dark:hover:text-neutral-200"
                  >
                    <ChevronUp size={16} />
                  </button>
                  <button
                    type="button"
                    aria-label="Flyt ned"
                    disabled={index === order.length - 1}
                    onClick={() => move(index, 1)}
                    className="rounded p-1 text-neutral-400 hover:text-neutral-700 disabled:opacity-30 dark:hover:text-neutral-200"
                  >
                    <ChevronDown size={16} />
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ol>

      {result && (
        <FeedbackLine
          isCorrect={result.isCorrect}
          text={result.isCorrect ? result.explanationDa : "Ikke helt rigtigt endnu — prøv at ændre rækkefølgen."}
        />
      )}

      {locked && (
        <div className="mt-1 rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 dark:border-emerald-900 dark:bg-emerald-950/20">
          <SetMembershipPicker sets={content.items} selectedId={null} celebrate />
        </div>
      )}

      <HintBlock hints={[content.hintDa]} />
      {!locked && (
        <Button onClick={handleSubmit} isLoading={isSubmitting} className="self-start">
          Tjek svar
        </Button>
      )}
    </div>
  );
}
