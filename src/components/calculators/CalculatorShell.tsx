"use client";

import type { ReactNode } from "react";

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
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="mt-1 text-neutral-500">{description}</p>
      </div>

      <div className="flex flex-col gap-4 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
        {children}
        <button
          type="button"
          onClick={onCalculate}
          className="self-start rounded-md bg-neutral-900 px-4 py-2 font-medium text-white dark:bg-white dark:text-neutral-900"
        >
          Beregn
        </button>
      </div>

      {error && (
        <p role="alert" className="text-red-600 dark:text-red-400">
          {error}
        </p>
      )}

      {result !== null && !error && (
        <div className="flex flex-col gap-3 rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
          <p className="text-lg font-semibold">Svar: {result}</p>
          <ol className="flex flex-col gap-1 text-sm text-neutral-600 dark:text-neutral-400">
            {steps.map((step, i) => (
              <li key={i}>
                {i + 1}. {step}
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}
