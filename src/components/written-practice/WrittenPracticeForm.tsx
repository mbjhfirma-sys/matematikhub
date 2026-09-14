"use client";

import { useRef, useState } from "react";
import { MathWorkspace } from "@/components/workspace/MathWorkspace";
import { saveResponse, toggleSelfCheckItem, checkWrittenEquation } from "@/lib/written-practice/actions";
import type { ClientWrittenPracticeConfig } from "@/lib/written-practice/config";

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
        <h2 className="text-lg font-medium">{config.promptDa}</h2>
        <span className="text-xs text-neutral-400">
          {status === "saving" ? "Gemmer…" : status === "saved" ? "Gemt" : ""}
        </span>
      </div>

      {config.fields.map((field) => (
        <div key={field.key} className="flex flex-col gap-2">
          <label className="text-sm font-medium">{field.labelDa}</label>
          {field.kind === "text" ? (
            <textarea
              value={content[field.key] ?? ""}
              onChange={(e) => updateField(field.key, e.target.value)}
              rows={4}
              className="w-full rounded-md border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
            />
          ) : (
            <>
              <p className="font-mono text-sm text-neutral-500">Ligning: {field.equationLatex}</p>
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
        <div className="rounded-md border border-neutral-200 p-4 dark:border-neutral-800">
          <p className="mb-2 text-sm font-medium">Tjek din besvarelse selv:</p>
          <ul className="flex flex-col gap-2">
            {config.selfCheckItemsDa.map((item) => (
              <li key={item}>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={selfChecked.includes(item)}
                    onChange={() => handleToggleSelfCheck(item)}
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
        </div>
      )}
    </div>
  );
}
