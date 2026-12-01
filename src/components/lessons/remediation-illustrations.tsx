import type React from "react";
import { FractionBarDiagram } from "@/components/lessons/FractionBarDiagram";
import { PercentGrid } from "@/components/teaching/PercentageBarExplorer";
import { leastCommonDenominator } from "@/lib/math/fraction";
import { formatKr } from "@/lib/exercise-generation/families/money-format";
import type { FractionBinaryOpParams } from "@/lib/exercise-generation/families/fraction-arithmetic";
import type { LinearEquationParams } from "@/lib/exercise-generation/families/linear-equation";
import type { PercentageOfQuantityParams } from "@/lib/exercise-generation/families/percentage-calculate";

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

export const REMEDIATION_ILLUSTRATIONS: Record<string, React.ComponentType<RemediationIllustrationProps>> = {
  "fraction-arithmetic.addition.v1": FractionCommonDenominatorIllustration,
  "fraction-arithmetic.subtraction.v1": FractionCommonDenominatorIllustration,
  "linear-equation.two-step.v1": EquationImbalanceIllustration,
  "percentage-calculate.of-quantity.v1": PercentageOfQuantityIllustration,
};
