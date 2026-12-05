"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useRef, useState } from "react";
import { ListChecks } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { submitInteractiveExercise } from "@/lib/lessons/content-block-actions";
import type { ClientInteractiveExerciseContent } from "@/lib/lessons/content-blocks";
import type { GradedResult } from "@/components/lessons/GradedBlockSteps";
import type { GradeOutcome } from "@/lib/curriculum-pipeline/answer-kinds";
import { NumberLineDiagram } from "@/components/lessons/NumberLineDiagram";
import { parseNumberLineMovementPrompt } from "@/lib/lessons/parse-numberline-prompt";

// Danish decimal convention — a class-wide (static) setting, not per-
// instance; harmless to set again if EquationStepsExercise.tsx already has.
if (typeof window !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- required by TS's JSX intrinsic-element augmentation, no ES2015-module form exists
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

type Content = Extract<ClientInteractiveExerciseContent, { kind: "structured_task" }>;
type Field = Content["fields"][number]["field"];

/**
 * `componentKey` ("algebra", "balance", "numberline", ...) is an internal
 * routing value — it picks which visual treatment renders (see this
 * file's own comment on `FieldInput`) and must never reach the student as
 * literal text. "PLATFORM-WIDE EDUCATIONAL EXPERIENCE AND CONTENT QUALITY
 * OVERHAUL" directive, section 5: "Examples such as NUMBERLINE ... must
 * never appear as ordinary educational titles." This was previously
 * rendered verbatim, uppercased, as this exercise's own label. Unknown
 * keys fall back to a generic, still-natural Danish label rather than
 * leaking the raw value — the grading/rendering pipeline already treats
 * an unrecognized `componentKey` as a legitimate, supported case (plain
 * fallback UI), so its label must be equally safe.
 */
const COMPONENT_KEY_LABELS_DA: Record<string, string> = {
  algebra: "Algebraisk opgave",
  balance: "Ligningsopgave",
  fraction: "Brøkopgave",
  arithmetic: "Regneopgave",
  geometry: "Geometriopgave",
  graph: "Grafopgave",
  numberline: "Tallinje-opgave",
  percent: "Procentopgave",
  statistics: "Statistikopgave",
  counting: "Kombinatorikopgave",
  probability: "Sandsynlighedsopgave",
  sort: "Sorteringsopgave",
  cas: "CAS-opgave",
};

/**
 * Engineering-efficiency-and-architecture-correction directive §1: reuse
 * the SAME `NumberLineDiagram` the dynamically-generated
 * number-line.integer-arithmetic.v1 widget already renders with, rather
 * than building a second number-line component for this static content —
 * these legacy blocks have no structured params, only the Danish
 * `promptDa` prose a human/import script originally wrote, so
 * `parseNumberLineMovementPrompt` extracts a diagram's worth of params
 * from the one consistent template most "numberline" content actually
 * follows. Returns `null` (no visual, current/prior behavior) for a
 * prompt that doesn't match — never a guessed or partially-wrong diagram.
 * Extend this per componentKey only once a SAFE, reliable extraction
 * exists for it — "balance"/"graph"/"geometry" content was checked
 * directly and does not share "numberline"'s single consistent template,
 * so it is correctly left as a documented follow-up, not forced here.
 */
function ComponentVisualAid({ componentKey, promptDa, revealMovement }: { componentKey: string; promptDa: string; revealMovement: boolean }) {
  if (componentKey === "numberline") {
    const sequence = parseNumberLineMovementPrompt(promptDa);
    if (sequence) {
      return (
        <div className="overflow-hidden rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
          <NumberLineDiagram params={{ template: "sequence", ...sequence }} revealMovement={revealMovement} />
        </div>
      );
    }
  }
  return null;
}

// A generic multi-field renderer for everything `ComponentVisualAid`
// above does not (yet) recognize — 23 distinct component_keys exist in
// the supplied curriculum package; this proves the grading/completion
// pipeline works end-to-end on real content first, exactly the "prove it
// narrow and real before building it broad" pattern this session has
// used throughout. Richer per-component visuals beyond "numberline" (an
// actual two-pan balance, a draggable sort, a live graph) are a real,
// scoped follow-up, not done here.
//
// ordered_list/unordered_set render as one ";"-separated text input,
// parsed into an array on submit — simpler than per-item nested widgets,
// correct for the common case (a set/list of short values), a known
// simplification for anything needing its own rich per-item input.
function FieldInput({
  field,
  inputRef,
  disabled,
}: {
  field: Field;
  inputRef: (el: MathfieldElement | HTMLInputElement | HTMLTextAreaElement | null) => void;
  disabled: boolean;
}) {
  switch (field.kind) {
    case "rational":
    case "decimal":
    case "expression":
    case "equation":
      return (
        <math-field
          ref={inputRef as (el: MathfieldElement | null) => void}
          suppressHydrationWarning
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-lg transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
        />
      );
    case "rubric":
      return (
        <textarea
          ref={inputRef as (el: HTMLTextAreaElement | null) => void}
          disabled={disabled}
          rows={3}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-brand-400 focus:outline-none disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900"
        />
      );
    case "categorical":
    case "ordered_list":
    case "unordered_set":
      return (
        <input
          ref={inputRef as (el: HTMLInputElement | null) => void}
          type="text"
          disabled={disabled}
          placeholder={field.kind === "categorical" ? undefined : "adskil med ;"}
          className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-brand-400 focus:outline-none disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900"
        />
      );
  }
}

function readFieldValue(field: Field, el: MathfieldElement | HTMLInputElement | HTMLTextAreaElement | null): unknown {
  if (!el) return field.kind === "ordered_list" || field.kind === "unordered_set" ? [] : "";
  if (field.kind === "ordered_list" || field.kind === "unordered_set") {
    const raw = (el as HTMLInputElement).value ?? "";
    return raw
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);
  }
  if (el instanceof MathfieldElement) return el.getValue("latex");
  return (el as HTMLInputElement | HTMLTextAreaElement).value;
}

export function StructuredTaskExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Content;
  onGraded: (result: GradedResult) => void;
}) {
  const refs = useRef<(MathfieldElement | HTMLInputElement | HTMLTextAreaElement | null)[]>([]);
  const [isChecking, setIsChecking] = useState(false);
  const [perField, setPerField] = useState<GradeOutcome[] | null>(null);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const isComplete = perField !== null && perField.every((o) => o.correct);

  async function handleCheck() {
    const values = content.fields.map((f, i) => readFieldValue(f.field, refs.current[i]));
    setIsChecking(true);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "structured_task", values, hintUsed });
      if (res.kind !== "structured_task") return;
      setPerField(res.perField);
      if (res.isComplete) {
        onGraded({ correctCount: res.perField.length, totalCount: res.perField.length });
        if (res.explanationDa) setExplanationDa(res.explanationDa);
      }
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label={COMPONENT_KEY_LABELS_DA[content.componentKey] ?? "Opgave"} />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>
      <ComponentVisualAid componentKey={content.componentKey} promptDa={content.promptDa} revealMovement={isComplete} />

      {isComplete ? (
        explanationDa && <FeedbackLine isCorrect text={explanationDa} />
      ) : (
        <>
          <div className="flex flex-col gap-3">
            {content.fields.map((f, i) => (
              <label key={i} className="flex flex-col gap-1">
                <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">{f.label}</span>
                <FieldInput
                  field={f.field}
                  disabled={isChecking}
                  inputRef={(el) => {
                    refs.current[i] = el;
                  }}
                />
                {perField?.[i] && !perField[i].correct && (
                  <span className="text-xs text-amber-600 dark:text-amber-400">
                    {perField[i].needsHumanReview ? "Afventer manuel bedømmelse." : (perField[i].reason ?? "Ikke korrekt endnu.")}
                  </span>
                )}
              </label>
            ))}
          </div>

          {content.hintsDa.length > 0 && <HintBlock hints={content.hintsDa} onShow={() => setHintUsed(true)} />}

          <Button onClick={handleCheck} disabled={isChecking} isLoading={isChecking} className="self-start">
            <ListChecks size={15} /> Tjek svar
          </Button>
        </>
      )}
    </div>
  );
}
