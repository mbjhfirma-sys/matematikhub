"use client";

import "mathlive";
import { MathfieldElement } from "mathlive";
import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, XCircle, RotateCcw, Settings, Sigma } from "lucide-react";
import { generatePlacementQuestion, checkPlacementAnswer } from "@/lib/placement/actions";
import { Card, IconBox } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

if (typeof window !== "undefined") {
  MathfieldElement.decimalSeparator = ",";
}

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace -- same augmentation as MathWorkspace.tsx/OpgaveloeserRunner.tsx, required by TS's JSX intrinsic-element typing
  namespace JSX {
    interface IntrinsicElements {
      "math-field": React.DetailedHTMLProps<React.HTMLAttributes<MathfieldElement>, MathfieldElement>;
    }
  }
}

const TOTAL_QUESTIONS = 5;

type Phase = "idle" | "question" | "done";

export function PlacementCheck() {
  const fieldRef = useRef<MathfieldElement>(null);
  const [phase, setPhase] = useState<Phase>("idle");
  const [questionNumber, setQuestionNumber] = useState(0);
  const [promptDa, setPromptDa] = useState("");
  const [questionVersionId, setQuestionVersionId] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [lastResult, setLastResult] = useState<boolean | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function startOrNext() {
    setIsBusy(true);
    setError(null);
    setLastResult(null);
    try {
      const q = await generatePlacementQuestion();
      setPromptDa(q.promptDa);
      setQuestionVersionId(q.questionVersionId);
      fieldRef.current?.setValue("");
      setPhase("question");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Kunne ikke hente et spørgsmål.");
    } finally {
      setIsBusy(false);
    }
  }

  async function handleAnswer() {
    if (!questionVersionId || isBusy) return;
    const latex = fieldRef.current?.getValue("latex")?.trim() ?? "";
    if (!latex) return;
    setIsBusy(true);
    try {
      const { isCorrect } = await checkPlacementAnswer({ questionVersionId, latex });
      setLastResult(isCorrect);
      if (isCorrect) setCorrectCount((c) => c + 1);

      const nextNumber = questionNumber + 1;
      setQuestionNumber(nextNumber);

      setTimeout(async () => {
        setLastResult(null);
        if (nextNumber >= TOTAL_QUESTIONS) {
          setPhase("done");
        } else {
          await startOrNext();
        }
      }, 900);
    } finally {
      setIsBusy(false);
    }
  }

  if (phase === "idle") {
    return (
      <Card className="flex flex-col items-center gap-4 py-10 text-center">
        <IconBox icon={Sigma} size={48} />
        <div>
          <p className="font-medium text-neutral-900 dark:text-white">Øvelsesprøve: grundlæggende ligninger</p>
          <p className="mt-1 max-w-md text-sm text-neutral-500">
            {TOTAL_QUESTIONS} korte opgaver fra grundforløbet. Dette er <strong>ikke</strong> den officielle
            screeningstest — bare en hurtig fornemmelse af, hvor sikker du er i de grundlæggende
            ligningsfærdigheder.
          </p>
        </div>
        <Button onClick={() => { setQuestionNumber(0); setCorrectCount(0); void startOrNext(); }} isLoading={isBusy}>
          Start øvelsesprøve <ArrowRight size={15} />
        </Button>
        {error && <p className="text-sm text-red-600 dark:text-red-400">{error}</p>}
      </Card>
    );
  }

  if (phase === "question") {
    return (
      <Card className="flex flex-col gap-5">
        <div className="flex items-center justify-between text-sm">
          <span className="font-medium text-neutral-700 dark:text-neutral-200">
            Spørgsmål {questionNumber + 1} af {TOTAL_QUESTIONS}
          </span>
          <span className="text-neutral-400">{correctCount} rigtige indtil nu</span>
        </div>
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
          <div
            className="h-full rounded-full bg-brand-500 transition-[width] duration-500"
            style={{ width: `${(questionNumber / TOTAL_QUESTIONS) * 100}%` }}
          />
        </div>

        <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">{promptDa}</h2>

        <math-field
          key={questionVersionId}
          ref={fieldRef}
          suppressHydrationWarning
          className="w-full rounded-xl border border-neutral-300 px-4 py-3 text-xl transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
        />

        {lastResult !== null && (
          <p
            className={`flex items-center gap-1.5 text-sm font-medium ${
              lastResult ? "text-emerald-600 dark:text-emerald-400" : "text-amber-600 dark:text-amber-400"
            }`}
          >
            {lastResult ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
            {lastResult ? "Rigtigt!" : "Ikke helt — vi går videre."}
          </p>
        )}

        <Button onClick={handleAnswer} isLoading={isBusy} disabled={lastResult !== null} className="self-start">
          Aflever svar
        </Button>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col items-center gap-4 py-10 text-center">
      <IconBox icon={correctCount >= 4 ? CheckCircle2 : Sigma} tone={correctCount >= 4 ? "emerald" : "brand"} size={48} />
      <div>
        <p className="font-medium text-neutral-900 dark:text-white">
          Du svarede rigtigt på {correctCount} af {TOTAL_QUESTIONS}
        </p>
        <p className="mt-1 max-w-md text-sm text-neutral-500">
          {correctCount >= 4
            ? "Du virker sikker i de grundlæggende ligningsfærdigheder."
            : correctCount >= 2
              ? "Du har styr på det grundlæggende, men kan have gavn af mere øvelse."
              : "De grundlæggende ligningsfærdigheder er værd at øve mere på."}{" "}
          Husk, at dette ikke er en officiel vurdering — tal med din lærer, hvis du seriøst overvejer at skifte
          niveau.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button variant="secondary" onClick={() => { setQuestionNumber(0); setCorrectCount(0); setPhase("idle"); }}>
          <RotateCcw size={15} /> Prøv igen
        </Button>
        <Link href="/settings">
          <Button variant="ghost">
            <Settings size={15} /> Gå til Studieprofil
          </Button>
        </Link>
      </div>
    </Card>
  );
}
