"use client";

import { useState } from "react";
import { Check, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { casWorkflowActivity, CAS_EQUATIONS } from "@/lib/teaching/activities/cas-workflow";

/**
 * Renders `casWorkflowActivity` — not a graded assessment (there is no
 * single numeric answer here, by design), but a walkthrough of the real
 * CAS workflow: enter the equation, read every returned solution, verify
 * each by substitution, and judge physical meaning in context. Each
 * check mark/cross is paired with the word "går op"/"går IKKE op" in
 * text, never color/icon alone.
 */
export function CasWorkflowExplorer() {
  const [state, setState] = useState(casWorkflowActivity.initialState);
  const [exploredAnother, setExploredAnother] = useState(false);
  const model = casWorkflowActivity.computeModel(state);

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-neutral-600 dark:text-neutral-400">Prøv selv: vælg en ligning, og se hvordan den løses og kontrolleres med et CAS-værktøj.</p>

      <div className="flex flex-wrap gap-2">
        {CAS_EQUATIONS.map((eq, i) => (
          <Button
            key={i}
            variant={state.equationIndex === i ? "primary" : "secondary"}
            onClick={() => {
              if (i !== state.equationIndex) setExploredAnother(true);
              setState({ equationIndex: i });
            }}
          >
            {eq.labelDa}
          </Button>
        ))}
      </div>

      <div className="flex flex-col gap-2 rounded-xl border border-neutral-200 p-4 font-mono text-sm dark:border-neutral-800">
        <p className="text-neutral-900 dark:text-white">Ligning: {model.equation.labelDa}</p>
        <p className="text-neutral-500 dark:text-neutral-400">
          Kommando: Solve({model.equation.labelDa}, {model.equation.unknown})
        </p>
        <p className="text-neutral-900 dark:text-white">
          Resultat: {model.equation.unknown} = {model.equation.solutions.join(" eller ")}
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        {model.verifications.map((v) => (
          <div key={v.value} className="flex items-center gap-2 text-sm">
            {v.checksOut ? <Check size={15} className="text-emerald-600" /> : <X size={15} className="text-red-600" />}
            <span className="text-neutral-700 dark:text-neutral-300">
              {model.equation.unknown} = {v.value}: {v.checksOut ? "går op i den oprindelige ligning" : "går IKKE op"}
              {model.equation.contextDa && !v.isMeaningful && " — men giver ikke fysisk mening her"}
            </span>
          </div>
        ))}
      </div>

      <p className="leading-relaxed text-neutral-700 dark:text-neutral-300">{casWorkflowActivity.explainDa(state, model)}</p>

      {exploredAnother && (
        <ul className="list-inside list-disc text-sm text-neutral-500 dark:text-neutral-400">
          {casWorkflowActivity.discoveryQuestionsDa?.(state, model).map((q, i) => <li key={i}>{q}</li>)}
        </ul>
      )}
    </div>
  );
}
