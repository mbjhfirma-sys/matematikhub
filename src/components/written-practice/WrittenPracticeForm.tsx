"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Check, Loader2, ClipboardCheck, Sigma } from "lucide-react";
import { saveResponse, toggleSelfCheckItem, checkWrittenEquation } from "@/lib/written-practice/actions";
import type { ClientWrittenPracticeConfig } from "@/lib/written-practice/config";
import { Card } from "@/components/ui/Card";

// mathlive's SSR bundle doesn't export MathfieldElement, which MathWorkspace
// imports at module scope — deferred client-only to avoid the same
// app-wide SSR crash this caused elsewhere (confirmed by a real build
// error; see InteractiveExercises.tsx's identical fix for the full story).
const MathWorkspace = dynamic(() => import("@/components/workspace/MathWorkspace").then((m) => m.MathWorkspace), {
  ssr: false,
});

const AUTOSAVE_DELAY_MS = 1200;

export function WrittenPracticeForm({
  skillId,
  config,
  initialContent,
  initialSelfChecked,
}: {
  skillId: string;
  config: ClientWrittenPracticeConfig;
  initialContent: Record<string, string>;
  initialSelfChecked: string[];
}) {
  const [content, setContent] = useState<Record<string, string>>(initialContent);
  const [selfChecked, setSelfChecked] = useState<string[]>(initialSelfChecked);
  const [status, setStatus] = useState<"idle" | "saving" | "saved">("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function scheduleSave(next: Record<string, string>) {
    setStatus("idle");
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      setStatus("saving");
      saveResponse(skillId, next)
        .then(() => setStatus("saved"))
        .catch(() => setStatus("idle"));
    }, AUTOSAVE_DELAY_MS);
  }

  function updateField(key: string, value: string) {
    const next = { ...content, [key]: value };
    setContent(next);
    scheduleSave(next);
  }

  function handleToggleSelfCheck(item: string) {
    const isChecked = selfChecked.includes(item);
    const next = isChecked ? selfChecked.filter((i) => i !== item) : [...selfChecked, item];
    setSelfChecked(next);
    toggleSelfCheckItem(skillId, item, !isChecked);
  }

  const allFilled = config.fields.every((f) => (content[f.key] ?? "").trim().length > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
          {config.promptDa}
        </h2>
        <span className="flex items-center gap-1.5 text-xs text-neutral-400">
          {status === "saving" && (
            <>
              <Loader2 size={13} className="animate-spin" /> Gemmer…
            </>
          )}
          {status === "saved" && (
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <Check size={13} /> Gemt
            </span>
          )}
        </span>
      </div>

      {config.fields.map((field) => (
        <div key={field.key} className="flex flex-col gap-2">
          <label className="text-sm font-medium text-neutral-700 dark:text-neutral-200">
            {field.labelDa}
          </label>
          {field.kind === "text" ? (
            <textarea
              value={content[field.key] ?? ""}
              onChange={(e) => updateField(field.key, e.target.value)}
              rows={4}
              className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
            />
          ) : (
            <>
              <p className="flex items-center gap-1.5 font-mono text-sm text-neutral-500">
                <Sigma size={14} className="text-brand-500" /> Ligning: {field.equationLatex}
              </p>
              <MathWorkspace
                mode="practise"
                onCheckStep={async (latex, stepNumber) => {
                  void stepNumber;
                  const res = await checkWrittenEquation({ skillId, fieldKey: field.key, latex });
                  updateField(field.key, latex);
                  return res;
                }}
                onSubmit={async (latex, stepNumber) => {
                  void stepNumber;
                  const res = await checkWrittenEquation({ skillId, fieldKey: field.key, latex });
                  updateField(field.key, latex);
                  return { ...res, canRetry: true };
                }}
              />
            </>
          )}
        </div>
      ))}

      {allFilled && (
        <Card>
          <p className="mb-3 flex items-center gap-1.5 font-medium text-neutral-900 dark:text-white">
            <ClipboardCheck size={16} className="text-brand-500" /> Tjek din besvarelse selv:
          </p>
          <ul className="flex flex-col gap-2.5">
            {config.selfCheckItemsDa.map((item) => (
              <li key={item}>
                <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700 dark:text-neutral-300">
                  <input
                    type="checkbox"
                    checked={selfChecked.includes(item)}
                    onChange={() => handleToggleSelfCheck(item)}
                    className="h-4 w-4 accent-brand-600"
                  />
                  {item}
                </label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-neutral-400">
            Dette er en selvtjek — det bliver ikke automatisk rettet. Din besvarelse tæller som
            &quot;vist med støtte&quot;, ikke &quot;vist selvstændigt&quot;.
          </p>
        </Card>
      )}
    </div>
  );
}
