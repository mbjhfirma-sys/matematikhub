"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { LineChart, Sigma, Target } from "lucide-react";
import { GeoGebraApplet, type GeoGebraApi } from "@/components/geogebra/GeoGebraApplet";
import { buildGraphSetupCommands } from "@/lib/calculators/graphing";
import { formatNumber } from "@/lib/calculators/format";
import { Card, IconBox } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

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
        <p className="text-sm text-neutral-400">
          <Link href="/calculators" className="hover:text-neutral-600 dark:hover:text-neutral-300">
            Regnemaskiner
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Graftegner</span>
        </p>
        <div className="mt-3 flex items-start gap-3">
          <IconBox icon={LineChart} />
          <div>
            <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">Graftegner</h1>
            <p className="mt-1 text-neutral-500">
              Indtast et udtryk for f(x) for at se grafen, og evaluér funktionen i et bestemt punkt.
            </p>
          </div>
        </div>
      </div>

      <Card className="flex flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-200">
            <Sigma size={14} className="text-brand-500" /> f(x) =
          </span>
          <input
            type="text"
            value={expression}
            onChange={(e) => setExpression(e.target.value)}
            placeholder="fx x^2-3x+2"
            className="rounded-lg border border-neutral-300 px-3 py-2.5 font-mono transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
        <Button onClick={handleShowGraph} className="self-start">
          <LineChart size={15} /> Vis graf
        </Button>

        <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
          <GeoGebraApplet
            key={appletKey}
            appName="graphing"
            setupCommands={buildGraphSetupCommands(activeExpression)}
            onReady={(api) => {
              apiRef.current = api;
            }}
          />
        </div>
      </Card>

      <Card className="flex flex-col gap-3">
        <div className="flex items-end gap-3">
          <label className="flex flex-1 flex-col gap-1.5 text-sm">
            <span className="flex items-center gap-1.5 font-medium text-neutral-700 dark:text-neutral-200">
              <Target size={14} className="text-brand-500" /> Evaluér i x =
            </span>
            <input
              type="text"
              inputMode="decimal"
              value={evalX}
              onChange={(e) => setEvalX(e.target.value)}
              placeholder="fx 2"
              className="rounded-lg border border-neutral-300 px-3 py-2.5 transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          </label>
          <Button variant="secondary" onClick={handleEvaluate}>
            Beregn f(x)
          </Button>
        </div>
        {evalResult && (
          <p className="font-medium text-neutral-900 dark:text-white">{evalResult}</p>
        )}
      </Card>
    </div>
  );
}
