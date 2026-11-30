"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Mic,
  Clock,
  ArrowRight,
  Sparkles,
  ExternalLink,
  RotateCcw,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";
import { startOralQuestion, submitSelfAssessment } from "@/lib/oral-exam/actions";
import type { ClientOralQuestion } from "@/lib/oral-exam/service";
import { ORAL_RUBRIC, SELF_GRADE_LABELS, type SelfGrade } from "@/lib/oral-exam/rubric";
import { categoryIcon } from "@/lib/lessons/category-icon";
import { useCountdown, formatCountdown } from "@/lib/hooks/useCountdown";
import { Card, IconBox } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

type Phase = "idle" | "prep" | "exam" | "reflect" | "done";

type Context = { prepMinutes: number; examMinutes: number; bankSize: number };

export function OralExamPrep({ context }: { context: Context }) {
  const [phase, setPhase] = useState<Phase>("idle");
  const [question, setQuestion] = useState<ClientOralQuestion | null>(null);
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [isDrawing, setIsDrawing] = useState(false);
  const [drawError, setDrawError] = useState<string | null>(null);
  const [selfRatings, setSelfRatings] = useState<Partial<Record<"dybde" | "sprog" | "bredde", SelfGrade>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleDraw() {
    setIsDrawing(true);
    setDrawError(null);
    try {
      const result = await startOralQuestion();
      setQuestion(result.question);
      setAttemptId(result.attemptId);
      setNotes("");
      setSelfRatings({});
      setPhase("prep");
    } catch (err) {
      setDrawError(err instanceof Error ? err.message : "Kunne ikke trække et spørgsmål.");
    } finally {
      setIsDrawing(false);
    }
  }

  async function handleFinishReflection() {
    if (!attemptId || !selfRatings.dybde || !selfRatings.sprog || !selfRatings.bredde) return;
    setIsSubmitting(true);
    try {
      await submitSelfAssessment({
        attemptId,
        selfDybde: selfRatings.dybde,
        selfSprog: selfRatings.sprog,
        selfBredde: selfRatings.bredde,
      });
      setPhase("done");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (phase === "idle") {
    return (
      <Card className="flex flex-col items-center gap-4 py-10 text-center">
        <IconBox icon={Mic} tone="fuchsia" size={48} />
        <div>
          <p className="font-medium text-neutral-900 dark:text-white">Klar til at træne mundtlig eksamen?</p>
          <p className="mt-1 max-w-md text-sm text-neutral-500">
            Du trækker et tilfældigt spørgsmål fra din bank på {context.bankSize} spørgsmål, får{" "}
            {context.prepMinutes} minutters forberedelse og {context.examMinutes} minutters eksamination — ligesom
            til den rigtige eksamen.
          </p>
        </div>
        <Button onClick={handleDraw} isLoading={isDrawing}>
          <Sparkles size={15} /> Træk et spørgsmål
        </Button>
        {drawError && (
          <p className="flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400">
            <AlertCircle size={14} /> {drawError}
          </p>
        )}
      </Card>
    );
  }

  if ((phase === "prep" || phase === "exam") && question) {
    return (
      <PrepOrExamPhase
        key={phase}
        phase={phase}
        question={question}
        context={context}
        notes={notes}
        setNotes={setNotes}
        onPrepDone={() => setPhase("exam")}
        onExamDone={() => setPhase("reflect")}
      />
    );
  }

  if (phase === "reflect" && question) {
    const allRated = selfRatings.dybde && selfRatings.sprog && selfRatings.bredde;
    return (
      <Card className="flex flex-col gap-5">
        <div>
          <p className="font-medium text-neutral-900 dark:text-white">Hvordan synes du, det gik?</p>
          <p className="mt-1 text-sm text-neutral-500">
            Vurdér din egen mundtlige besvarelse ud fra de officielle karakterbeskrivelser. Det er din egen
            selvvurdering — ikke en automatisk bedømmelse.
          </p>
        </div>

        {ORAL_RUBRIC.map((dim) => (
          <div key={dim.id} className="flex flex-col gap-2">
            <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">{dim.title}</p>
            <div className="flex flex-col gap-2 sm:flex-row">
              {(Object.keys(SELF_GRADE_LABELS) as SelfGrade[]).map((grade) => (
                <button
                  key={grade}
                  type="button"
                  onClick={() => setSelfRatings((prev) => ({ ...prev, [dim.id]: grade }))}
                  className={`flex-1 rounded-lg border p-3 text-left text-xs transition-colors ${
                    selfRatings[dim.id] === grade
                      ? "border-brand-400 bg-brand-50 dark:border-brand-700 dark:bg-brand-900/30"
                      : "border-neutral-200 hover:border-neutral-300 dark:border-neutral-800 dark:hover:border-neutral-700"
                  }`}
                >
                  <p className="mb-1 font-semibold text-neutral-800 dark:text-neutral-100">
                    {SELF_GRADE_LABELS[grade]}
                  </p>
                  <p className="text-neutral-500 dark:text-neutral-400">{dim.descriptions[grade]}</p>
                </button>
              ))}
            </div>
          </div>
        ))}

        <Button onClick={handleFinishReflection} disabled={!allRated} isLoading={isSubmitting} className="self-start">
          Gem og afslut
        </Button>
      </Card>
    );
  }

  if (phase === "done") {
    return (
      <Card className="flex flex-col items-center gap-4 py-10 text-center">
        <IconBox icon={CheckCircle2} tone="emerald" size={48} />
        <div>
          <p className="font-medium text-neutral-900 dark:text-white">Godt klaret!</p>
          <p className="mt-1 text-sm text-neutral-500">Din øvelse er gemt. Vil du prøve et nyt spørgsmål?</p>
        </div>
        <Button onClick={handleDraw} isLoading={isDrawing} variant="secondary">
          <RotateCcw size={15} /> Træk et nyt spørgsmål
        </Button>
        {drawError && (
          <p className="flex items-center gap-1.5 text-sm text-red-600 dark:text-red-400">
            <AlertCircle size={14} /> {drawError}
          </p>
        )}
      </Card>
    );
  }

  return null;
}

function PrepOrExamPhase({
  phase,
  question,
  context,
  notes,
  setNotes,
  onPrepDone,
  onExamDone,
}: {
  phase: "prep" | "exam";
  question: ClientOralQuestion;
  context: Context;
  notes: string;
  setNotes: (v: string) => void;
  onPrepDone: () => void;
  onExamDone: () => void;
}) {
  const minutes = phase === "prep" ? context.prepMinutes : context.examMinutes;
  const secondsLeft = useCountdown(minutes * 60, phase === "prep" ? onPrepDone : onExamDone);
  const Icon = categoryIcon(question.category);

  return (
    <Card className="flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
            phase === "prep"
              ? "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
              : "bg-fuchsia-50 text-fuchsia-700 dark:bg-fuchsia-950 dark:text-fuchsia-300"
          }`}
        >
          {phase === "prep" ? "Forberedelse" : "Eksamination"}
        </span>
        <span className="flex items-center gap-1.5 font-mono text-lg font-bold text-neutral-900 dark:text-white">
          <Clock size={16} className="text-neutral-400" />
          {formatCountdown(secondsLeft)}
        </span>
      </div>

      <div className="flex items-start gap-3">
        <IconBox icon={Icon} />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">{question.category}</p>
          <h2 className="font-display mt-0.5 text-lg font-bold text-neutral-900 dark:text-white">
            {question.overskriftDa}
          </h2>
          {question.fromSupplerendeStof && (
            <span className="mt-1 inline-block rounded-full bg-brand-50 px-2 py-0.5 text-xs font-medium text-brand-700 dark:bg-brand-900/40 dark:text-brand-300">
              Supplerende stof
            </span>
          )}
          <ul className="mt-3 flex list-disc flex-col gap-1.5 pl-5 text-sm text-neutral-600 dark:text-neutral-300">
            {question.underpunkterDa.map((u, i) => (
              <li key={i}>{u}</li>
            ))}
          </ul>
        </div>
      </div>

      {phase === "prep" && (
        <Link
          href="/formelsamling"
          target="_blank"
          className="inline-flex items-center gap-1.5 self-start text-sm font-medium text-brand-600 hover:underline dark:text-brand-300"
        >
          Åbn formelsamling <ExternalLink size={13} />
        </Link>
      )}

      <label className="flex flex-col gap-1.5">
        <span className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">
          {phase === "prep" ? "Dine noter (kun til dig selv)" : "Stikord undervejs"}
        </span>
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={4}
          placeholder="Skriv dine tanker, mens du forbereder dig…"
          className="rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
        />
      </label>

      <Button onClick={phase === "prep" ? onPrepDone : onExamDone} className="self-start">
        {phase === "prep" ? "Jeg er klar — gå til eksamination" : "Afslut eksamination"}
        <ArrowRight size={15} />
      </Button>
    </Card>
  );
}
