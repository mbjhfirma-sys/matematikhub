"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useEffect, useRef, useState } from "react";
import { HelpCircle, CheckCircle2, XCircle, Sparkles, AlertTriangle, Send } from "lucide-react";
import { startOrGetRound, saveDraftAnswer, submitRound, getHint, type SubmitRoundResult } from "@/lib/rounds/actions";
import type { RoundState, RoundQuestionItem } from "@/lib/rounds/service";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";

if (typeof window !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- same augmentation as MathWorkspace.tsx and friends
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

const HINT_TIERS = ["concept", "next_step", "similar_example"] as const;

export function RoundRunner({ skillId, initialRound }: { skillId: string; initialRound: RoundState }) {
  const [state, setState] = useState<RoundState>(initialRound);
  const [result, setResult] = useState<SubmitRoundResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoadingNext, setIsLoadingNext] = useState(false);

  async function loadNextRound() {
    setIsLoadingNext(true);
    setError(null);
    try {
      const next = await startOrGetRound(skillId);
      setState(next);
      setResult(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Noget gik galt.");
    } finally {
      setIsLoadingNext(false);
    }
  }

  if (error) return <EmptyState icon={AlertTriangle} title="Noget gik galt" body={error} />;
  if (state.kind === "no_access") {
    return <EmptyState icon={AlertTriangle} title="Ingen adgang" body="Du har ikke adgang til dette underemne." />;
  }
  if (state.kind === "insufficient_bank") {
    return (
      <EmptyState
        icon={Sparkles}
        title="Ikke flere nye spørgsmål endnu"
        body="Du har besvaret alle de spørgsmål, der findes i banken lige nu for dette underemne. Nye spørgsmål kommer løbende til."
      />
    );
  }

  if (result) {
    return (
      <div className="flex flex-col gap-4">
        <Card className="flex flex-col items-center gap-2 py-8 text-center">
          {result.passed ? (
            <>
              <CheckCircle2 className="text-emerald-500" size={40} />
              <p className="font-medium text-neutral-900 dark:text-white">Bestået! 6 ud af 6 rigtige.</p>
            </>
          ) : (
            <>
              <XCircle className="text-amber-500" size={40} />
              <p className="font-medium text-neutral-900 dark:text-white">
                {result.items.filter((i) => i.isCorrect).length} ud af 6 rigtige — ikke bestået.
              </p>
              <p className="text-sm text-neutral-500">Du får seks nye spørgsmål i næste runde.</p>
            </>
          )}
          <Button onClick={loadNextRound} isLoading={isLoadingNext} className="mt-2">
            {result.passed ? "Øv dig videre" : "Start ny runde"}
          </Button>
        </Card>
        <div className="flex flex-col gap-3">
          {state.items.map((item, i) => {
            const r = result.items[i];
            return (
              <Card key={item.attemptItemId} className="flex items-start gap-3">
                <span className="mt-0.5 shrink-0">
                  {r.isCorrect ? (
                    <CheckCircle2 className="text-emerald-500" size={18} />
                  ) : (
                    <XCircle className="text-amber-500" size={18} />
                  )}
                </span>
                <div>
                  <p className="font-medium text-neutral-900 dark:text-white">{item.promptDa}</p>
                  <p className="mt-1 text-sm text-neutral-500">{r.detailDa}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  return <OpenRound round={state} onSubmitted={setResult} />;
}

function OpenRound({
  round,
  onSubmitted,
}: {
  round: Extract<RoundState, { kind: "round" }>;
  onSubmitted: (result: SubmitRoundResult) => void;
}) {
  const fieldRefs = useRef<Record<string, MathfieldElement | null>>({});
  const [answeredFlags, setAnsweredFlags] = useState<Record<string, boolean>>(
    Object.fromEntries(round.items.map((i) => [i.attemptItemId, !!i.responseLatex?.trim()])),
  );
  const [hintText, setHintText] = useState<Record<string, string>>({});
  const [hintTierIndex, setHintTierIndex] = useState<Record<string, number>>(
    Object.fromEntries(round.items.map((i) => [i.attemptItemId, i.hintTierUsed])),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    for (const item of round.items) {
      if (item.responseLatex) fieldRefs.current[item.attemptItemId]?.setValue(item.responseLatex);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- restores drafts once, right after the fields mount
  }, []);

  function getLatex(attemptItemId: string): string {
    return fieldRefs.current[attemptItemId]?.getValue("latex")?.trim() ?? "";
  }

  function handleInput(attemptItemId: string) {
    setAnsweredFlags((prev) => ({ ...prev, [attemptItemId]: !!getLatex(attemptItemId) }));
  }

  async function handleBlur(attemptItemId: string) {
    const latex = getLatex(attemptItemId);
    if (latex) await saveDraftAnswer(attemptItemId, latex).catch(() => {});
  }

  async function handleHint(item: RoundQuestionItem) {
    const nextTier = HINT_TIERS[hintTierIndex[item.attemptItemId] ?? 0];
    if (!nextTier) return;
    try {
      const hint = await getHint(item.attemptItemId, nextTier);
      setHintText((prev) => ({ ...prev, [item.attemptItemId]: hint.contentDa }));
      setHintTierIndex((prev) => ({ ...prev, [item.attemptItemId]: (prev[item.attemptItemId] ?? 0) + 1 }));
    } catch {
      // No hint authored at this tier — nothing to show.
    }
  }

  const allAnswered = round.items.every((i) => answeredFlags[i.attemptItemId]);

  async function handleSubmit() {
    setIsSubmitting(true);
    setError(null);
    try {
      await Promise.all(
        round.items.map((i) => {
          const latex = getLatex(i.attemptItemId);
          return latex ? saveDraftAnswer(i.attemptItemId, latex) : Promise.resolve();
        }),
      );
      onSubmitted(await submitRound(round.attemptId));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Noget gik galt.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-400">
        Besvar alle seks spørgsmål, og aflevér runden samlet. Et forkert svar giver en helt ny runde med seks nye
        spørgsmål — ingen af de seks kan byttes ud enkeltvis.
      </p>

      {round.items.map((item) => (
        <Card key={item.attemptItemId} className="flex flex-col gap-3">
          <p className="font-medium text-neutral-900 dark:text-white">
            {item.position}. {item.promptDa}
          </p>
          <math-field
            ref={(el: MathfieldElement | null) => {
              fieldRefs.current[item.attemptItemId] = el;
            }}
            suppressHydrationWarning
            onInput={() => handleInput(item.attemptItemId)}
            onBlur={() => handleBlur(item.attemptItemId)}
            className="rounded-lg border border-neutral-300 px-3 py-2.5 text-lg transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
          {hintText[item.attemptItemId] && (
            <p className="flex items-start gap-1.5 text-sm text-neutral-600 dark:text-neutral-400">
              <HelpCircle size={14} className="mt-0.5 shrink-0 text-brand-500" /> {hintText[item.attemptItemId]}
            </p>
          )}
          {(hintTierIndex[item.attemptItemId] ?? 0) < HINT_TIERS.length && (
            <Button variant="secondary" onClick={() => handleHint(item)} className="self-start">
              <HelpCircle size={14} /> {(hintTierIndex[item.attemptItemId] ?? 0) === 0 ? "Få et hint" : "Næste hint"}
            </Button>
          )}
        </Card>
      ))}

      {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}

      <Button onClick={handleSubmit} disabled={!allAnswered} isLoading={isSubmitting} className="self-start">
        <Send size={15} /> Aflever runde
      </Button>
    </div>
  );
}
