"use client";

import { useState } from "react";
import { ArrowRight, AlertTriangle, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { equationBalanceActivity } from "@/lib/teaching/activities/equation-balance";

/**
 * Renders `equationBalanceActivity` — a fixed, scripted 2-step sequence
 * (subtract from both sides, then divide both sides), matching the
 * manuscript's own worked example, plus a toggleable "what if we forget
 * the other side" demonstration that's the activity's real teaching
 * moment (not the arithmetic itself, which `linear-equation.two-step.v1`
 * already assesses independently).
 */
export function EquationBalanceExplorer() {
  const [state, setState] = useState(equationBalanceActivity.initialState);
  const model = equationBalanceActivity.computeModel(state);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">
        Prøv selv: udfør den samme operation på begge sider af ligningen, og se balancen bevares.
      </p>

      <div className="rounded-xl border border-neutral-200 p-4 text-center dark:border-neutral-800">
        <p className="font-mono text-2xl text-neutral-900 dark:text-white">
          {model.leftSide} = {model.rightSide}
        </p>
      </div>

      {!model.isSolved && (
        <Button
          className="self-start"
          onClick={() => setState((s) => ({ ...s, step: (s.step + 1) as 0 | 1 | 2, brokenBalanceShown: false }))}
        >
          {state.step === 0 ? "Træk 2 fra begge sider" : "Divider begge sider med 3"} <ArrowRight size={15} />
        </Button>
      )}

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{equationBalanceActivity.explainDa(state, model)}</p>

      {state.step >= 1 && (
        <Button
          variant="secondary"
          className="self-start"
          onClick={() => setState((s) => ({ ...s, brokenBalanceShown: !s.brokenBalanceShown }))}
        >
          <AlertTriangle size={15} /> {state.brokenBalanceShown ? "Skjul demonstrationen" : "Hvad sker der, hvis vi glemmer den anden side?"}
        </Button>
      )}

      {model.broken && (
        <div className="flex flex-col gap-1 rounded-lg bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
          <p>
            Kun venstre side ændret: {model.broken.wrongLeft} = {model.broken.wrongRight}, altså x = {model.broken.wrongX}.
          </p>
          <p>
            Tjek i den oprindelige ligning ({model.broken.originalLeft} = {model.broken.checkRight}): {model.broken.checkLeft}, ikke {model.broken.checkRight}.
          </p>
        </div>
      )}

      {model.isSolved && !state.brokenBalanceShown && (
        <p className="flex items-center gap-1.5 text-sm text-emerald-600 dark:text-emerald-400">
          <CheckCircle2 size={15} /> x = {model.solutionX} — prøv demonstrationen ovenfor, hvis du ikke allerede har set den.
        </p>
      )}

      <p className="flex items-center gap-1.5 text-sm text-neutral-500 dark:text-neutral-400">
        Nu skal du selv skrive ligningens løsningstrin — uden at kunne se dem her.
      </p>
    </div>
  );
}
