"use client";

import { useState } from "react";
import { CheckCircle2, Flame, XCircle } from "lucide-react";
import Link from "next/link";
import { checkPreviewExpression } from "@/lib/lessons/preview-actions";

// Same worked example shown throughout the hero copy ("opstil, omskriv,
// beregn") and checked by the same validator real practice questions use
// (@/lib/lessons/preview-actions) — a genuine piece of the product, not a
// mockup. The two real steps shown on a correct answer are the actual
// expansion, not an invented explanation.
const SOURCE = "3(x+4)";
const TARGET = "3x+12";
const STEPS = ["3(x+4) = 3·x + 3·4", "= 3x + 12"];

export function HeroDemo() {
  const [answer, setAnswer] = useState("");
  const [status, setStatus] = useState<"idle" | "correct" | "incorrect">(
    "idle",
  );
  const [isChecking, setIsChecking] = useState(false);

  async function handleCheck() {
    setIsChecking(true);
    const { correct } = await checkPreviewExpression(answer, TARGET);
    setStatus(correct ? "correct" : "incorrect");
    setIsChecking(false);
  }

  return (
    <div
      id="demo"
      className="scroll-mt-24 overflow-hidden rounded-lg border border-[var(--mkt-grid)] bg-[var(--mkt-white)] shadow-[0_8px_24px_rgba(22,35,63,0.08)]"
    >
      <div className="flex items-center justify-between border-b border-[var(--mkt-grid)] px-6 py-3 sm:px-8">
        <span className="inline-flex items-center rounded-full bg-[var(--mkt-teal)]/10 px-3 py-1 text-xs font-medium text-[var(--mkt-teal)]">
          Algebra · Eksempelopgave
        </span>
        <span className="flex items-center gap-1 text-xs font-medium text-[var(--mkt-gold)]">
          <Flame size={14} />
          Hold din stime i gang
        </span>
      </div>

      <div className="p-6 sm:p-8">
        <div className="rounded-lg bg-[var(--mkt-wash)] p-4">
          <p className="text-xs font-medium tracking-wide text-[var(--mkt-ink-soft)] uppercase">
            Opgaveformulering
          </p>
          <p className="mt-1 font-[family-name:var(--font-display)] text-lg">
            Gang parentesen ud:
          </p>
          <p className="mt-2 rounded-md bg-[var(--mkt-white)] p-3 text-center font-[family-name:var(--font-display)] text-xl text-[var(--mkt-teal)]">
            {SOURCE}
          </p>
        </div>

        <label className="mt-5 flex flex-col gap-1.5 text-sm font-medium text-[var(--mkt-ink)]">
          Dit udtryk uden parentes:
          <div className="flex flex-wrap items-center gap-3">
            <input
              aria-label="Dit udtryk uden parentes"
              value={answer}
              onChange={(e) => {
                setAnswer(e.target.value);
                setStatus("idle");
              }}
              placeholder="fx 3x+12"
              className="flex-1 rounded-md border border-[var(--mkt-grid)] px-3 py-2 text-sm font-normal focus:border-[var(--mkt-teal)] focus:outline-none"
            />
            <button
              type="button"
              onClick={handleCheck}
              disabled={!answer.trim() || isChecking}
              className="rounded-sm bg-[var(--mkt-teal)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--mkt-teal-dark)] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {isChecking ? "Tjekker…" : "Kontrollér"}
            </button>
          </div>
        </label>

        {status === "incorrect" && (
          <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-red-600">
            <XCircle size={15} />
            Ikke helt endnu — prøv igen.
          </p>
        )}

        {status === "correct" && (
          <div className="mt-4 rounded-lg bg-[var(--mkt-teal)]/10 p-4">
            <p className="flex items-center gap-1.5 text-sm font-medium text-[var(--mkt-teal)]">
              <CheckCircle2 size={15} />
              Rigtigt — sådan ser du det:
            </p>
            <div className="mt-2 flex flex-col gap-0.5 font-mono text-sm text-[var(--mkt-ink-soft)]">
              {STEPS.map((step) => (
                <p key={step}>{step}</p>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between bg-[var(--mkt-wash)] px-6 py-3 text-sm sm:px-8">
        <span className="text-[var(--mkt-ink-soft)]">
          Sidder du fast? Du får hjælp i tre trin.
        </span>
        <Link
          href="/signup"
          className="font-medium text-[var(--mkt-teal)] hover:underline"
        >
          Opret konto
        </Link>
      </div>
    </div>
  );
}
