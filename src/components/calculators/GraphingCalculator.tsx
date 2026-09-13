"use client";

import { useRef, useState } from "react";
import { GeoGebraApplet, type GeoGebraApi } from "@/components/geogebra/GeoGebraApplet";
import { buildGraphSetupCommands } from "@/lib/calculators/graphing";
import { formatNumber } from "@/lib/calculators/format";

export function GraphingCalculator() {
  const [expression, setExpression] = useState("x^2-3x+2");
  const [activeExpression, setActiveExpression] = useState("x^2-3x+2");
  const [appletKey, setAppletKey] = useState(0);
  const [evalX, setEvalX] = useState("");
  const [evalResult, setEvalResult] = useState<string | null>(null);
  const apiRef = useRef<GeoGebraApi | null>(null);

  function handleShowGraph() {
    setActiveExpression(expression);
    setAppletKey((k) => k + 1);
    setEvalResult(null);
  }

  function handleEvaluate() {
    const api = apiRef.current;
    if (!api) return;
    const x = Number(evalX.replace(",", "."));
    if (Number.isNaN(x)) {
      setEvalResult("Indtast et gyldigt tal for x.");
      return;
    }
    api.evalCommand(`__eval_y=f(${x})`);
    const y = api.getValue("__eval_y");
    setEvalResult(`f(${formatNumber(x)}) = ${formatNumber(y)}`);
  }

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold">Graftegner</h1>
        <p className="mt-1 text-neutral-500">
          Indtast et udtryk for f(x) for at se grafen, og evaluér funktionen i
          et bestemt punkt.
        </p>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
        <label className="flex flex-col gap-1 text-sm">
          <span className="font-medium">f(x) =</span>
          <input
            type="text"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            placeholder="fx x^2-3x+2"
            className="rounded-md border border-neutral-300 px-3 py-2 font-mono dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
        <button
          type="button"
          onClick={handleShowGraph}
          className="self-start rounded-md bg-neutral-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-neutral-900"
        >
          Vis graf
        </button>

        <GeoGebraApplet
          key={appletKey}
          appName="graphing"
          setupCommands={buildGraphSetupCommands(activeExpression)}
          onReady={(api) => {
            apiRef.current = api;
          }}
        />
      </div>

      <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
        <div className="flex items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-medium">Evaluér i x =</span>
            <input
              type="text"
              inputMode="decimal"
              value={evalX}
              onChange={(e) => setEvalX(e.target.value)}
              placeholder="fx 2"
              className="rounded-md border border-neutral-300 px-3 py-2 dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>
          <button
            type="button"
            onClick={handleEvaluate}
            className="rounded-md border border-neutral-300 px-4 py-2 font-medium dark:border-neutral-700"
          >
            Beregn f(x)
          </button>
        </div>
        {evalResult && <p className="font-medium">{evalResult}</p>}
      </div>
    </div>
  );
}
