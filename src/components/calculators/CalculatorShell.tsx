"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { Calculator, AlertCircle, CircleCheck } from "lucide-react";
import { Card, IconBox } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

export function CalculatorShell({
  title,
  description,
  children,
  onCalculate,
  result,
  steps,
  error,
}: {
  title: string;
  description: string;
  children: ReactNode;
  onCalculate: () => void;
  result: string | null;
  steps: string[];
  error: string | null;
}) {
  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-6">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href="/calculators" className="hover:text-neutral-600 dark:hover:text-neutral-300">
            Regnemaskiner
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">{title}</span>
        </p>
        <div className="mt-3 flex items-start gap-3">
          <IconBox icon={Calculator} />
          <div>
            <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">{title}</h1>
            <p className="mt-1 text-neutral-500">{description}</p>
          </div>
        </div>
      </div>

      <Card className="flex flex-col gap-4">
        {children}
        <Button onClick={onCalculate} className="self-start">
          <Calculator size={15} /> Beregn
        </Button>
      </Card>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          <AlertCircle size={16} className="shrink-0" /> {error}
        </div>
      )}

      {result !== null && !error && (
        <Card className="flex flex-col gap-3 border-emerald-200 bg-emerald-50/50 dark:border-emerald-900 dark:bg-emerald-950/30">
          <p className="flex items-center gap-2 text-lg font-semibold text-emerald-800 dark:text-emerald-300">
            <CircleCheck size={19} /> Svar: {result}
          </p>
          <ol className="flex flex-col gap-2 text-sm text-neutral-600 dark:text-neutral-400">
            {steps.map((step, i) => (
              <li key={i} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-white text-xs font-medium text-emerald-700 dark:bg-neutral-900 dark:text-emerald-300">
                  {i + 1}
                </span>
                {step}
              </li>
            ))}
          </ol>
        </Card>
      )}
    </div>
  );
}
