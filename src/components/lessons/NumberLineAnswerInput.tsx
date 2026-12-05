"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { NumberLineDiagram, type NumberLineDiagramParams } from "@/components/lessons/NumberLineDiagram";

/**
 * Engineering-efficiency-and-architecture-correction directive §1: the
 * student answers a number-line question BY INTERACTING WITH THE NUMBER
 * LINE (drag the marker, click a position, or nudge it with keyboard
 * arrows/these buttons) — not only by typing into a bare text field next
 * to a passive illustration. The text field stays too (directive §2:
 * "retain ordinary mathematical inputs where they are genuinely the
 * appropriate interaction" — typing is still the fastest path for a
 * student who already knows the number), kept as the exact same
 * `placeholder="Dit svar"` field the existing e2e coverage already
 * targets; dragging the marker and typing both just update the same
 * controlled `value`, so neither path can disagree with the other.
 *
 * No client-side grading happens here — `value` is read by the caller
 * (e.g. `GeneratedNumberLineExercise`) only when the student presses
 * "Tjek svar", exactly like the plain text input it replaces. Nothing
 * about server-side grading, evidence persistence, hints, or
 * answer-protection (the diagram's own pre-reveal range) changes.
 */
export function NumberLineAnswerInput({
  params,
  revealMovement,
  value,
  onChange,
  disabled,
  onSubmit,
}: {
  params: NumberLineDiagramParams;
  revealMovement: boolean;
  value: string;
  onChange: (value: string) => void;
  disabled: boolean;
  /** Called on Enter in the text field — the same submit affordance the
   * plain text input this component replaces already had. */
  onSubmit?: () => void;
}) {
  const parsed = value.trim() === "" ? null : Number(value.replace(",", "."));
  const current = parsed !== null && Number.isFinite(parsed) ? parsed : null;

  function setNumeric(next: number) {
    onChange(String(next));
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="overflow-hidden rounded-xl border border-neutral-200 p-3 dark:border-neutral-800">
        <NumberLineDiagram
          params={params}
          revealMovement={revealMovement}
          interactive={{ value: current, onChange: setNumeric, disabled, labelDa: "Dit svar på tallinjen" }}
        />
      </div>

      <div className="flex items-center gap-2">
        <Button type="button" variant="secondary" aria-label="Flyt svar til venstre" disabled={disabled} onClick={() => setNumeric((current ?? 0) - 1)}>
          <Minus size={15} />
        </Button>
        <input
          type="text"
          inputMode="decimal"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") onSubmit?.();
          }}
          placeholder="Dit svar"
          className="w-full max-w-[9rem] rounded-xl border border-neutral-300 px-4 py-3 text-center text-lg transition-colors focus:border-brand-400 focus:outline-none disabled:opacity-60 dark:border-neutral-700 dark:bg-neutral-900"
        />
        <Button type="button" variant="secondary" aria-label="Flyt svar til højre" disabled={disabled} onClick={() => setNumeric((current ?? 0) + 1)}>
          <Plus size={15} />
        </Button>
      </div>
    </div>
  );
}
