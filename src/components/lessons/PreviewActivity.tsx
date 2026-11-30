"use client";

import { useState } from "react";
import { CheckCircle2, XCircle, RefreshCw, Sparkles } from "lucide-react";
import { checkPreviewExpression } from "@/lib/lessons/preview-actions";
import { Button } from "@/components/ui/Button";

// Deterministic per-lesson variety without client/server randomness ever
// disagreeing at hydration — same reasoning as avoiding Math.random() in
// initial render state. Not cryptographic; just a stable, well-spread seed.
function seedFromCode(code: string): number {
  let h = 0;
  for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

const inputClass =
  "rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900";
const sliderClass = "w-full accent-brand-600";

function Feedback({ status }: { status: "idle" | "correct" | "incorrect" }) {
  if (status === "idle") return null;
  return status === "correct" ? (
    <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600 dark:text-emerald-400">
      <CheckCircle2 size={15} /> Rigtigt.
    </p>
  ) : (
    <p className="flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400">
      <XCircle size={15} /> Ikke helt endnu — prøv igen.
    </p>
  );
}

function SymbolicPreview({ seed }: { seed: number }) {
  const factor = 2 + (seed % 4);
  const constant = 2 + ((seed >> 3) % 8);
  const source = `${factor}(x+${constant})`;
  const target = `${factor}x+${factor * constant}`;

  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "incorrect">("idle");
  const [isChecking, setIsChecking] = useState(false);

  async function handleCheck() {
    setIsChecking(true);
    const { correct } = await checkPreviewExpression(answer, target);
    setStatus(correct ? "correct" : "incorrect");
    setIsChecking(false);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-sm text-neutral-600 dark:text-neutral-400">
        Gang parentesen ud: <span className="font-semibold text-neutral-900 dark:text-white">{source}</span>
      </p>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Dit udtryk uden parentes"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setStatus("idle");
          }}
          placeholder="fx 3x+12"
          className={`${inputClass} flex-1`}
        />
        <Button variant="secondary" onClick={handleCheck} isLoading={isChecking} disabled={!answer.trim()}>
          Kontrollér
        </Button>
      </div>
      <Feedback status={status} />
    </div>
  );
}

function GeometryPreview({ seed }: { seed: number }) {
  const a = 3 + (seed % 4);
  const [b, setB] = useState(4 + ((seed >> 2) % 4));
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "incorrect">("idle");
  const expected = Math.sqrt(a * a + b * b);

  function handleCheck() {
    const value = Number(answer.replace(",", "."));
    setStatus(Number.isFinite(value) && Math.abs(value - expected) < 0.05 ? "correct" : "incorrect");
  }

  const scale = 16;
  return (
    <div className="flex flex-col gap-3">
      <svg viewBox="0 0 200 140" className="h-32 w-full max-w-xs text-neutral-400" role="img" aria-label={`Retvinklet trekant med kateter ${a} og ${b}`}>
        <polygon
          points={`20,120 ${20 + a * scale},120 20,${120 - b * scale}`}
          className="fill-brand-50 stroke-brand-400 dark:fill-brand-900/30"
          strokeWidth={2}
        />
        <text x={20 + (a * scale) / 2 - 5} y={135} className="fill-current text-xs">{a}</text>
        <text x={2} y={120 - (b * scale) / 2} className="fill-current text-xs">{b}</text>
        <text x={20 + (a * scale) / 2 + 8} y={120 - (b * scale) / 2 - 4} className="fill-current text-xs font-semibold">?</text>
      </svg>
      <label className="flex flex-col gap-1 text-sm text-neutral-600 dark:text-neutral-400">
        Lodret katete: <strong className="text-neutral-900 dark:text-white">{b}</strong>
        <input
          type="range"
          min={2}
          max={9}
          value={b}
          onChange={(e) => {
            setB(Number(e.target.value));
            setAnswer("");
            setStatus("idle");
          }}
          className={sliderClass}
          aria-label="Lodret katete"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Hypotenusens længde"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setStatus("idle");
          }}
          placeholder="Hypotenuse, to decimaler"
          className={`${inputClass} flex-1`}
        />
        <Button variant="secondary" onClick={handleCheck} disabled={!answer.trim()}>
          Kontrollér
        </Button>
      </div>
      <Feedback status={status} />
    </div>
  );
}

function DataPreview({ seed }: { seed: number }) {
  const base = [3 + (seed % 5), 6 + ((seed >> 2) % 5), 9 + ((seed >> 4) % 5)];
  const [last, setLast] = useState(4 + ((seed >> 6) % 10));
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "incorrect">("idle");
  const values = [...base, last];
  const expected = values.reduce((s, v) => s + v, 0) / values.length;

  function handleCheck() {
    const value = Number(answer.replace(",", "."));
    setStatus(Number.isFinite(value) && Math.abs(value - expected) < 0.05 ? "correct" : "incorrect");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex h-24 items-stretch gap-2">
        {values.map((v, i) => (
          <div key={i} className="flex flex-1 flex-col items-center justify-end gap-1">
            {/* A percentage height only resolves against a parent with a
                definite height — items-stretch above (not items-end) is
                what gives this column that 96px box to size against. */}
            <div
              className="w-full rounded-t bg-brand-200 dark:bg-brand-800"
              style={{ height: `${Math.min(100, v * 6)}%` }}
            />
            <span className="text-xs text-neutral-500">{v}</span>
          </div>
        ))}
      </div>
      <label className="flex flex-col gap-1 text-sm text-neutral-600 dark:text-neutral-400">
        Sidste observation: <strong className="text-neutral-900 dark:text-white">{last}</strong>
        <input
          type="range"
          min={1}
          max={20}
          value={last}
          onChange={(e) => {
            setLast(Number(e.target.value));
            setAnswer("");
            setStatus("idle");
          }}
          className={sliderClass}
          aria-label="Sidste observation"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Datasættets gennemsnit"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setStatus("idle");
          }}
          placeholder="Gennemsnit"
          className={`${inputClass} flex-1`}
        />
        <Button variant="secondary" onClick={handleCheck} disabled={!answer.trim()}>
          Kontrollér
        </Button>
      </div>
      <Feedback status={status} />
    </div>
  );
}

function ModelPreview({ seed }: { seed: number }) {
  const slope = 1 + (seed % 4);
  const intercept = -3 + ((seed >> 3) % 7);
  const [x, setX] = useState(2 + ((seed >> 5) % 6));
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "incorrect">("idle");
  const expected = slope * x + intercept;

  function handleCheck() {
    const value = Number(answer.replace(",", "."));
    setStatus(Number.isFinite(value) && Math.abs(value - expected) < 1e-9 ? "correct" : "incorrect");
  }

  const y = (v: number) => 110 - (slope * v + intercept) * 8;
  return (
    <div className="flex flex-col gap-3">
      <p className="font-mono text-sm text-neutral-600 dark:text-neutral-400">
        f(x) = {slope}x {intercept >= 0 ? "+" : "−"} {Math.abs(intercept)}
      </p>
      <svg viewBox="0 0 200 130" className="h-28 w-full max-w-xs text-neutral-400" role="img" aria-label="Graf for den lineære model">
        <line x1={10} y1={110} x2={190} y2={110} stroke="currentColor" strokeWidth={1} />
        <line x1={10} y1={10} x2={10} y2={110} stroke="currentColor" strokeWidth={1} />
        <line x1={10} y1={y(0)} x2={190} y2={y(9)} className="stroke-brand-500" strokeWidth={2} />
        <circle cx={10 + x * 20} cy={y(x)} r={4} className="fill-brand-600" />
      </svg>
      <label className="flex flex-col gap-1 text-sm text-neutral-600 dark:text-neutral-400">
        x = <strong className="text-neutral-900 dark:text-white">{x}</strong>
        <input
          type="range"
          min={0}
          max={9}
          value={x}
          onChange={(e) => {
            setX(Number(e.target.value));
            setAnswer("");
            setStatus("idle");
          }}
          className={sliderClass}
          aria-label="x-værdi"
        />
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <input
          aria-label="Modellens output"
          value={answer}
          onChange={(e) => {
            setAnswer(e.target.value);
            setStatus("idle");
          }}
          placeholder={`f(${x}) = ?`}
          className={`${inputClass} flex-1`}
        />
        <Button variant="secondary" onClick={handleCheck} disabled={!answer.trim()}>
          Kontrollér
        </Button>
      </div>
      <Feedback status={status} />
    </div>
  );
}

const ARGUMENT_STEPS = ["Forudsætning", "Definition", "Begrundet trin", "Konklusion"];

function ArgumentPreview({ titleDa }: { titleDa: string }) {
  const [chosen, setChosen] = useState<string[]>([]);
  const [status, setStatus] = useState<"idle" | "correct" | "incorrect">("idle");

  function choose(step: string) {
    if (step === ARGUMENT_STEPS[chosen.length]) {
      const next = [...chosen, step];
      setChosen(next);
      if (next.length === ARGUMENT_STEPS.length) setStatus("correct");
    } else {
      setChosen([]);
      setStatus("incorrect");
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Byg argumentet for <strong>{titleDa.toLowerCase()}</strong> i den rigtige rækkefølge.
      </p>
      <div className="grid grid-cols-4 gap-1.5">
        {ARGUMENT_STEPS.map((_, i) => (
          <div
            key={i}
            className={`rounded-lg border px-2 py-2 text-center text-xs font-medium ${
              chosen[i]
                ? "border-brand-300 bg-brand-50 text-brand-700 dark:border-brand-700 dark:bg-brand-900/30 dark:text-brand-300"
                : "border-dashed border-neutral-300 text-neutral-400 dark:border-neutral-700"
            }`}
          >
            {chosen[i] ?? i + 1}
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {["Konklusion", "Begrundet trin", "Forudsætning", "Definition"].map((step) => (
          <button
            key={step}
            type="button"
            disabled={chosen.includes(step)}
            onClick={() => choose(step)}
            className="rounded-lg border border-neutral-300 px-3 py-1.5 text-sm transition-colors hover:border-brand-300 hover:text-brand-700 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-700 dark:hover:border-brand-700 dark:hover:text-brand-300"
          >
            {step}
          </button>
        ))}
      </div>
      <Feedback status={status} />
    </div>
  );
}

function IterationPreview({ seed }: { seed: number }) {
  const target = 5 + (seed % 15);
  const [iterations, setIterations] = useState<number[]>([2 + (seed % 4)]);

  function nextIteration() {
    const current = iterations[iterations.length - 1];
    const next = 0.5 * (current + target / current);
    setIterations((prev) => [...prev, next]);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Denne metode nærmer sig √{target} ved at gentage sig selv. Kør nogle iterationer, og se ændringen blive mindre.
      </p>
      <div className="flex flex-wrap gap-2">
        {iterations.map((v, i) => (
          <div key={i} className="rounded-lg border border-neutral-200 px-2.5 py-1.5 text-center text-xs dark:border-neutral-800">
            <div className="text-neutral-400">x{i}</div>
            <div className="font-mono font-medium text-neutral-900 dark:text-white">{v.toFixed(4)}</div>
          </div>
        ))}
      </div>
      <Button variant="secondary" onClick={nextIteration} disabled={iterations.length >= 6} className="self-start">
        <RefreshCw size={14} /> Kør næste iteration
      </Button>
      {iterations.length > 1 && (
        <p className="text-xs text-neutral-500">
          Seneste ændring: {Math.abs(iterations.at(-1)! - iterations.at(-2)!).toFixed(4)}
        </p>
      )}
    </div>
  );
}

export function PreviewActivity({
  catalogueCode,
  activityKey,
  titleDa,
}: {
  catalogueCode: string;
  activityKey: "W" | "G" | "D" | "M" | "E" | "N";
  titleDa: string;
}) {
  const seed = seedFromCode(catalogueCode);

  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900">
      <p className="mb-3 flex items-center gap-1.5 text-xs font-semibold tracking-wide text-brand-600 uppercase dark:text-brand-300">
        <Sparkles size={13} /> Smagsprøve
      </p>
      {activityKey === "W" && <SymbolicPreview seed={seed} />}
      {activityKey === "G" && <GeometryPreview seed={seed} />}
      {activityKey === "D" && <DataPreview seed={seed} />}
      {activityKey === "M" && <ModelPreview seed={seed} />}
      {activityKey === "E" && <ArgumentPreview titleDa={titleDa} />}
      {activityKey === "N" && <IterationPreview seed={seed} />}
    </div>
  );
}
