"use client";

import { useState } from "react";
import { useHint as requestHint } from "@/lib/practice/actions";

const TIERS = ["concept", "next_step", "similar_example"] as const;
type Tier = (typeof TIERS)[number];

const TIER_LABELS: Record<Tier, string> = {
  concept: "Forklar begrebet",
  next_step: "Hjælp til dette trin",
  similar_example: "Vis et lignende eksempel",
};

export function HintPanel({
  practiceSessionQuestionId,
  suggestedTier,
}: {
  practiceSessionQuestionId: string;
  // Based on the student's recent mistake pattern for this skill — never
  // auto-revealed, just a marker on the button that would reveal it.
  suggestedTier?: "concept" | "next_step" | null;
}) {
  const [revealed, setRevealed] = useState<{ tier: Tier; contentDa: string }[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const nextTier = TIERS[revealed.length];
  const isSuggested = !!nextTier && nextTier === suggestedTier;

  async function handleReveal() {
    if (!nextTier) return;
    setIsLoading(true);
    try {
      const { contentDa } = await requestHint({ practiceSessionQuestionId, tier: nextTier });
      setRevealed((prev) => [...prev, { tier: nextTier, contentDa }]);
    } catch {
      // No hint authored at this tier for this question — nothing to reveal.
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      {revealed.length > 0 && (
        <div className="flex flex-col gap-2 rounded-md border border-neutral-200 p-3 text-sm dark:border-neutral-800">
          {revealed.map((r) => (
            <p key={r.tier}>{r.contentDa}</p>
          ))}
        </div>
      )}
      {nextTier && (
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReveal}
            disabled={isLoading}
            className="self-start text-sm underline disabled:opacity-50"
          >
            {isLoading
              ? "Henter…"
              : revealed.length === 0
                ? `Få et hint (${TIER_LABELS[nextTier]})`
                : `Få endnu et hint (${TIER_LABELS[nextTier]})`}
          </button>
          {isSuggested && (
            <span className="rounded-full bg-blue-100 px-2 py-0.5 text-xs font-medium text-blue-800 dark:bg-blue-950 dark:text-blue-300">
              Anbefalet
            </span>
          )}
        </div>
      )}
    </div>
  );
}
