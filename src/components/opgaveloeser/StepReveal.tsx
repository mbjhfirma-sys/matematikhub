"use client";

import { useState } from "react";
import { ChevronDown, ChevronUp, Lightbulb } from "lucide-react";
import { formatNum, formatSignedTerm, formatQuadraticDisplay, formatLinearAnswer } from "./mathFormat";

/**
 * Computed from the real generated a/b/c/x₀ every time — never authored
 * text, unlike HintPanel's tiered hints (those are written against a fixed
 * hand-authored question, which doesn't exist for this always-generated
 * activity type).
 */
export function StepReveal({ a, b, c, x0 }: { a: number; b: number; c: number; x0: number }) {
  const [open, setOpen] = useState(false);

  const y0 = a * x0 * x0 + b * x0 + c;
  const slope = 2 * a * x0 + b;
  const intercept = y0 - slope * x0;

  const fDisplay = formatQuadraticDisplay(a, b, c);
  const derivativeDisplay = `${formatNum(2 * a)}x ${formatSignedTerm(b, "")}`;
  const finalAnswer = formatLinearAnswer(slope, intercept);

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--opg-outline-variant)]/30 bg-[var(--opg-surface-container-low)]/70">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between gap-3 p-3.5 text-left transition-colors hover:bg-[var(--opg-surface-container-high)]/60"
      >
        <span className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--opg-tertiary-fixed)] text-[var(--opg-on-tertiary-fixed)]">
            <Lightbulb size={16} />
          </span>
          <span className="font-bold text-[var(--opg-on-surface)]">
            Sidder du fast?{" "}
            <span className="font-semibold text-[var(--opg-primary)]">
              {open ? "Skjul mellemregning" : "Vis trin-for-trin mellemregning"}
            </span>
          </span>
        </span>
        <span className="flex items-center gap-1 text-[var(--opg-on-surface-variant)]">
          <span className="text-xs font-semibold">3 trin</span>
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </span>
      </button>

      {open && (
        <div className="flex flex-col gap-2.5 border-t border-[var(--opg-outline-variant)]/20 p-4 pt-3">
          <Step
            n={1}
            title="Beregn y-værdien (y₀)"
            result={`P(${formatNum(x0)}, ${formatNum(y0)})`}
            lines={[
              `f(${formatNum(x0)}) = ${fDisplay.replace(/x/g, `(${formatNum(x0)})`)} = ${formatNum(y0)}`,
              `Røringspunktet er dermed P(${formatNum(x0)}, ${formatNum(y0)}), så x₀ = ${formatNum(x0)} og y₀ = ${formatNum(y0)}.`,
            ]}
          />
          <Step
            n={2}
            title="Find differentialkvotient & hældning a"
            result={`a = ${formatNum(slope)}`}
            lines={[
              `f'(x) = ${derivativeDisplay}`,
              `a = f'(${formatNum(x0)}) = ${derivativeDisplay.replace(/x/g, `(${formatNum(x0)})`)} = ${formatNum(slope)}`,
            ]}
          />
          <Step
            n={3}
            title="Indsæt i tangentligningen"
            result={`y = ${finalAnswer}`}
            lines={[
              "y = a · (x − x₀) + y₀",
              `y = ${formatNum(slope)} · (x − ${formatNum(x0)}) + ${formatNum(y0)} ➔ y = ${finalAnswer}`,
            ]}
          />
        </div>
      )}
    </div>
  );
}

function Step({ n, title, result, lines }: { n: number; title: string; result: string; lines: string[] }) {
  return (
    <div className="flex flex-col gap-1 rounded-xl border border-[var(--opg-outline-variant)]/20 bg-[var(--opg-surface-warm)] p-3">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-sm font-bold text-[var(--opg-primary)]">
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--opg-primary-fixed)] text-[11px] font-bold text-[var(--opg-on-primary-fixed)]">
            {n}
          </span>
          Trin {n}: {title}
        </span>
        <span className="font-mono text-sm font-bold text-[var(--opg-secondary)]">{result}</span>
      </div>
      {lines.map((line, i) => (
        <p key={i} className="pl-6 font-mono text-sm text-[var(--opg-on-surface)]">
          {line}
        </p>
      ))}
    </div>
  );
}
