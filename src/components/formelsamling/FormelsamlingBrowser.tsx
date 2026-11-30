"use client";

import { useMemo, useState } from "react";
import { Search, Copy, Check } from "lucide-react";
import type { FormulaSection } from "@/lib/formelsamling/data";
import { categoryIcon } from "@/lib/lessons/category-icon";

// Reuses the same icon set the course catalogue uses — wherever a
// formelsamling section name happens to match a lesson category exactly
// (Geometri, Funktioner, Differentialregning, Integralregning,
// Differentialligninger) it gets that icon; categoryIcon's own fallback
// (BookOpen) covers every section name that doesn't match one.
const sectionIcon = categoryIcon;

function matches(section: FormulaSection, query: string): FormulaSection | null {
  if (!query) return section;
  const q = query.toLowerCase();
  if (section.title.toLowerCase().includes(q)) return section;
  const entries = section.entries.filter(
    (e) => e.label.toLowerCase().includes(q) || e.formula.toLowerCase().includes(q),
  );
  return entries.length > 0 ? { ...section, entries } : null;
}

export function FormelsamlingBrowser({ sections }: { sections: FormulaSection[] }) {
  const [query, setQuery] = useState("");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const filtered = useMemo(
    () => sections.map((s) => matches(s, query.trim())).filter((s): s is FormulaSection => s !== null),
    [sections, query],
  );

  async function handleCopy(key: string, formula: string) {
    try {
      await navigator.clipboard.writeText(formula);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey((k) => (k === key ? null : k)), 1500);
    } catch {
      // Clipboard access can be blocked (permissions, insecure context) —
      // the copy button simply doesn't confirm, nothing else depends on it.
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-end">
        <label className="relative flex-1 sm:max-w-xs">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-neutral-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Søg i formler…"
            className="w-full rounded-lg border border-neutral-300 py-2 pr-3 pl-9 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
          />
        </label>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[200px_1fr] lg:items-start">
        <nav className="hidden flex-col gap-0.5 lg:sticky lg:top-6 lg:flex">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              className="truncate rounded-lg px-3 py-1.5 text-sm text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-900 dark:hover:text-white"
            >
              {s.title}
            </a>
          ))}
        </nav>

        <div className="flex flex-col gap-5">
          {filtered.length === 0 ? (
            <p className="rounded-xl border border-dashed border-neutral-300 p-8 text-center text-sm text-neutral-500 dark:border-neutral-700">
              Ingen formler matcher &quot;{query}&quot;.
            </p>
          ) : (
            filtered.map((section) => {
              const Icon = sectionIcon(section.title);
              return (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-6 rounded-2xl border border-neutral-200 bg-white p-5 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <div className="mb-4 flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300">
                      <Icon size={16} />
                    </span>
                    <h2 className="font-display font-semibold text-neutral-900 dark:text-white">{section.title}</h2>
                  </div>
                  <div className="flex flex-col divide-y divide-neutral-100 dark:divide-neutral-800">
                    {section.entries.map((entry, i) => {
                      const key = `${section.id}-${i}`;
                      return (
                        <div key={key} className="group flex items-center justify-between gap-3 py-2.5">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">{entry.label}</p>
                            <p className="mt-0.5 truncate font-mono text-sm text-neutral-900 dark:text-neutral-100">
                              {entry.formula}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleCopy(key, entry.formula)}
                            className="shrink-0 rounded-lg p-1.5 text-neutral-300 opacity-0 transition-all group-hover:opacity-100 hover:bg-neutral-100 hover:text-neutral-600 dark:hover:bg-neutral-800 dark:hover:text-neutral-300"
                            title="Kopiér formel"
                          >
                            {copiedKey === key ? (
                              <Check size={15} className="text-emerald-600 dark:text-emerald-400" />
                            ) : (
                              <Copy size={15} />
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
