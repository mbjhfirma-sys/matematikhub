"use client";

import { useCallback } from "react";
import type React from "react";
import { FractionBarDiagram } from "@/components/lessons/FractionBarDiagram";
import { PercentGrid } from "@/components/teaching/PercentageBarExplorer";
import { NumberLineDiagram } from "@/components/lessons/NumberLineDiagram";
import { MathBoard, type JsxBoard } from "@/components/math-board/MathBoard";
import { drawAxes, drawLinearFunction, drawLabeledPoint } from "@/components/math-board/graph-helpers";
import { leastCommonDenominator } from "@/lib/math/fraction";
import { formatKr } from "@/lib/exercise-generation/families/money-format";
import type { FractionBinaryOpParams } from "@/lib/exercise-generation/families/fraction-arithmetic";
import type { LinearEquationParams } from "@/lib/exercise-generation/families/linear-equation";
import type { PercentageOfQuantityParams } from "@/lib/exercise-generation/families/percentage-calculate";
import type {
  InterestCapitalGrowthParams,
  InterestFindStartingCapitalParams,
  InterestFindRateParams,
} from "@/lib/exercise-generation/families/interest-formula";
import type { GraphicalSolveParams } from "@/lib/exercise-generation/families/linear-equation-graphical";
import type { NumberLineParams } from "@/lib/exercise-generation/families/number-line-integer";

/**
 * Failure-triggered illustrations (master prompt §2): each one is derived
 * from the EXACT generated instance's own params (never a fixed demo
 * equation) and, where relevant, the student's own submitted value —
 * never an arbitrary AI-generated image. Built by reusing the same
 * presentational diagram components the exercise widgets themselves
 * already use as visual aids (`FractionBarDiagram`, `PercentGrid`), not a
 * parallel illustration engine.
 *
 * Deliberately a small, explicit allowlist (`misconception.ts`'s own
 * `illustrationKeyForFamily`) — one real, accurate illustration per
 * family that's genuinely earned one, not a generic placeholder for
 * every family.
 */
export type RemediationIllustrationProps = { params: unknown; studentValue: string };

export function FractionCommonDenominatorIllustration({ params }: RemediationIllustrationProps) {
  const p = params as FractionBinaryOpParams;
  if (p.aD === p.bD) return null; // no common-denominator mistake is possible when the denominators already match
  const lcd = leastCommonDenominator({ n: p.aN, d: p.aD }, { n: p.bN, d: p.bD });
  const aAtLcd = p.aN * (lcd / p.aD);
  const bAtLcd = p.bN * (lcd / p.bD);
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
      <p className="text-sm text-amber-800 dark:text-amber-300">
        {p.aN}/{p.aD} og {p.bN}/{p.bD} har forskellige nævnere — de kan ikke lægges sammen eller trækkes fra hinanden, før de er skrevet om til samme nævner ({lcd}):
      </p>
      <div className="flex flex-wrap justify-center gap-4">
        <FractionBarDiagram denominator={lcd} shaded={aAtLcd} label={`${p.aN}/${p.aD} = ${aAtLcd}/${lcd}`} />
        <FractionBarDiagram denominator={lcd} shaded={bAtLcd} label={`${p.bN}/${p.bD} = ${bAtLcd}/${lcd}`} />
      </div>
    </div>
  );
}

function ImbalanceBar({ value, maxAbs, colorClass, label }: { value: number; maxAbs: number; colorClass: string; label: string }) {
  const width = Math.max(10, Math.round((Math.abs(value) / maxAbs) * 140));
  return (
    <div className="flex items-center gap-2">
      <span className="w-20 shrink-0 text-xs text-neutral-500 dark:text-neutral-400">{label}</span>
      <div className={`h-5 rounded ${colorClass}`} style={{ width }} />
      <span className="font-mono text-sm text-neutral-700 dark:text-neutral-300">{value}</span>
    </div>
  );
}

export function EquationImbalanceIllustration({ params }: RemediationIllustrationProps) {
  const p = params as LinearEquationParams;
  const correctRight = p.c - p.b;
  const mistakeRight = p.c; // the mistake: the constant term was removed from the left but never from the right
  const maxAbs = Math.max(Math.abs(p.a), Math.abs(correctRight), Math.abs(mistakeRight), 1);
  const constantAction = p.b > 0 ? `træk ${p.b} fra` : `læg ${Math.abs(p.b)} til`;
  return (
    <div className="flex flex-col gap-4 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">✓ Rigtigt: samme operation på begge sider</p>
        <ImbalanceBar value={p.a} maxAbs={maxAbs} colorClass="bg-emerald-400/70" label={`${p.a}x`} />
        <ImbalanceBar value={correctRight} maxAbs={maxAbs} colorClass="bg-emerald-400/70" label="højre side" />
      </div>
      <div className="flex flex-col gap-1">
        <p className="text-xs font-semibold text-red-700 dark:text-red-400">✗ Forkert: kun venstre side ændret</p>
        <ImbalanceBar value={p.a} maxAbs={maxAbs} colorClass="bg-red-400/70" label={`${p.a}x`} />
        <ImbalanceBar value={mistakeRight} maxAbs={maxAbs} colorClass="bg-red-400/70" label="højre side" />
      </div>
      <p className="text-sm text-amber-800 dark:text-amber-300">
        Ligningen er kun i balance, hvis du udfører den samme operation på begge sider — her: {constantAction} på BÅDE venstre og højre side.
      </p>
    </div>
  );
}

export function PercentageOfQuantityIllustration({ params, studentValue }: RemediationIllustrationProps) {
  const p = params as PercentageOfQuantityParams;
  const studentNumeric = parseFloat(studentValue.replace(",", "."));
  const impliedPercent = Number.isFinite(studentNumeric) && p.baseAmount > 0 ? Math.round((studentNumeric / p.baseAmount) * 100) : null;
  const clippedImplied = impliedPercent !== null ? Math.max(0, Math.min(100, impliedPercent)) : null;
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
      <p className="text-sm text-amber-800 dark:text-amber-300">
        Opgaven spørger om {p.percent} % af {formatKr(p.baseAmount)} — det er {p.percent} felter ud af 100, ikke hele beløbet og ikke en tiendedel af det.
      </p>
      <div className="flex flex-wrap justify-center gap-6">
        <div className="flex flex-col items-center gap-1">
          <PercentGrid shaded={p.percent} />
          <span className="text-xs text-neutral-500 dark:text-neutral-400">{p.percent} % (det opgaven spørger om)</span>
        </div>
        {clippedImplied !== null && (
          <div className="flex flex-col items-center gap-1">
            <PercentGrid shaded={clippedImplied} />
            <span className="text-xs text-neutral-500 dark:text-neutral-400">Dit svar svarer til ca. {impliedPercent} %</span>
          </div>
        )}
      </div>
    </div>
  );
}

function roundToOere(value: number): number {
  return Math.round(value * 100) / 100;
}

/**
 * Shared by the three interest-formula families below — the chapter's own
 * central misconception (simpel vs. sammensat rente) made visible as a
 * year-by-year bar comparison, computed directly from the exact instance's
 * own K0/rate/n rather than the fixed presets `interest-timeline.compound-
 * growth.v1` (teaching mode) uses, so it stays a genuine illustration of
 * THIS exercise, not a generic demo.
 */
function SimpleVsCompoundBars({ K0, ratePercent, n }: { K0: number; ratePercent: number; n: number }) {
  const r = ratePercent / 100;
  const years = Array.from({ length: n }, (_, i) => i + 1);
  const compound = years.map((year) => roundToOere(K0 * Math.pow(1 + r, year)));
  const simple = years.map((year) => roundToOere(K0 * (1 + r * year)));
  const maxAbs = Math.max(...compound, ...simple, 1);
  const finalDifference = roundToOere(compound[n - 1] - simple[n - 1]);
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
      <p className="text-sm text-amber-800 dark:text-amber-300">
        Rentes rente (sammensat) vokser hurtigere end simpel rente, fordi hvert års rente beregnes af den allerede voksede saldo, ikke kun af startkapitalen {formatKr(K0)}:
      </p>
      <div className="flex flex-col gap-2">
        {years.map((year) => (
          <div key={year} className="flex flex-col gap-0.5">
            <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">år {year}</span>
            <ImbalanceBar value={compound[year - 1]} maxAbs={maxAbs} colorClass="bg-emerald-400/70" label="rentes rente" />
            <ImbalanceBar value={simple[year - 1]} maxAbs={maxAbs} colorClass="bg-amber-400/70" label="simpel rente" />
          </div>
        ))}
      </div>
      <p className="text-sm text-amber-800 dark:text-amber-300">
        Efter {n} år er forskellen {formatKr(finalDifference)} — det er selve rentes-rente-effekten.
      </p>
    </div>
  );
}

export function InterestCapitalGrowthIllustration({ params }: RemediationIllustrationProps) {
  const p = params as InterestCapitalGrowthParams;
  return <SimpleVsCompoundBars K0={p.K0} ratePercent={p.percent} n={p.n} />;
}

export function InterestFindStartingCapitalIllustration({ params }: RemediationIllustrationProps) {
  const p = params as InterestFindStartingCapitalParams;
  return <SimpleVsCompoundBars K0={p.K0} ratePercent={p.percent} n={p.n} />;
}

export function InterestFindRateIllustration({ params }: RemediationIllustrationProps) {
  const p = params as InterestFindRateParams;
  if (p.percentSigned <= 0) return null; // the simple/compound comparison bars assume growth; a falling rate renders confusingly as "negative growth" bars
  return <SimpleVsCompoundBars K0={p.K0} ratePercent={p.percentSigned} n={p.n} />;
}

/**
 * The graph engine's first remediation illustration (directive G item 3's
 * own example: "incorrect reading of coordinates") — the SAME two lines
 * from the real instance, this time with the intersection LABELED with
 * both coordinates, so the student can see exactly which number (x) is
 * the actual solution versus which (y) is only the shared function
 * value there. Safe to label here, unlike the assessment board: the
 * student has already submitted twice, so showing the coordinate is
 * remediation, not answer-leakage ahead of grading.
 */
export function GraphicalSolveCoordinateIllustration({ params }: RemediationIllustrationProps) {
  const p = params as GraphicalSolveParams;
  const draw = useCallback(
    (board: JsxBoard) => {
      drawAxes(board);
      drawLinearFunction(board, p.a1, p.b1, { color: "#5a48d6", name: "f" });
      drawLinearFunction(board, p.a2, p.b2, { color: "#e07a5f", name: "g" });
      drawLabeledPoint(board, p.solutionX, p.solutionY, { color: "#1f2937", name: `(x=${p.solutionX}, y=${p.solutionY})` });
    },
    [p.a1, p.b1, p.a2, p.b2, p.solutionX, p.solutionY],
  );
  const margin = Math.max(Math.abs(p.solutionX), Math.abs(p.solutionY), 3) + 3;
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
      <p className="text-sm text-amber-800 dark:text-amber-300">
        Skæringspunktet har to koordinater — løsningen på ligningen er kun x-værdien. y er blot funktionernes fælles værdi i det punkt.
      </p>
      <MathBoard
        draw={draw}
        viewBounds={[-margin, margin, -margin, margin]}
        ariaLabel="Koordinatsystem med graferne for f og g, hvor skæringspunktets x- og y-koordinat begge er vist"
        className="h-56 w-full rounded-lg border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
      />
    </div>
  );
}

/**
 * number-line.integer-arithmetic.v1's own remediation — this IS the point
 * where revealing the full answer is appropriate (the student has already
 * had 2 wrong attempts; `RemediationPanel`'s own doc comment: shown "from
 * the second consecutive wrong attempt onward"), unlike
 * `GeneratedNumberLineExercise`'s pre-answer view, which keeps
 * `revealMovement` false specifically to avoid leaking it before then.
 * Reuses `NumberLineDiagram` directly rather than a second, parallel
 * number-line drawing routine.
 */
export function NumberLineMisconceptionIllustration({ params }: RemediationIllustrationProps) {
  const p = params as NumberLineParams;
  const explanationDa =
    p.template === "movement"
      ? `Start ved ${p.start} og følg pilen: ${p.delta < 0 ? "et minus betyder bevægelse til venstre" : "et plus betyder bevægelse til højre"}, ${Math.abs(p.delta)} skridt. Du lander på ${p.start + p.delta}.`
      : `${Math.max(p.a, p.b)} ligger længst til højre på tallinjen, så ${Math.max(p.a, p.b)} er størst — cifrenes størrelse (${Math.abs(p.a)} og ${Math.abs(p.b)}) afgør ikke det, kun positionen på tallinjen gør.`;
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 dark:border-amber-900 dark:bg-amber-950/40">
      <NumberLineDiagram params={p} revealMovement />
      <p className="text-sm text-amber-800 dark:text-amber-300">{explanationDa}</p>
    </div>
  );
}

export const REMEDIATION_ILLUSTRATIONS: Record<string, React.ComponentType<RemediationIllustrationProps>> = {
  "fraction-arithmetic.addition.v1": FractionCommonDenominatorIllustration,
  "fraction-arithmetic.subtraction.v1": FractionCommonDenominatorIllustration,
  "linear-equation.two-step.v1": EquationImbalanceIllustration,
  "percentage-calculate.of-quantity.v1": PercentageOfQuantityIllustration,
  "interest-formula.capital-growth.v1": InterestCapitalGrowthIllustration,
  "interest-formula.find-starting-capital.v1": InterestFindStartingCapitalIllustration,
  "interest-formula.find-rate.v1": InterestFindRateIllustration,
  "linear-equation.graphical-solve.v1": GraphicalSolveCoordinateIllustration,
  "number-line.integer-arithmetic.v1": NumberLineMisconceptionIllustration,
};
