"use client";

import { useEffect, useState } from "react";
import { Dices, Loader2, ListPlus, ShieldCheck, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { DYNAMIC_LESSON_WIDGETS } from "@/components/lessons/dynamic-lesson-widgets";
import {
  previewInspectInstance,
  previewBatch,
  approveExerciseFamily,
  requestExerciseFamilyChanges,
  type PreviewInspection,
} from "@/lib/exercise-studio/actions";
import type { FamilyApprovalStatus } from "@/lib/exercise-generation/family-approval";

/**
 * Exercise Studio v2's family review workbench. Everything rendered here —
 * the interactive widget included — runs through the real production
 * generator/validator/widget code (see preview.ts); nothing here is a
 * second, admin-only implementation of the mathematics.
 */
export function ExercisePreviewPanel({
  familyId,
  generatorVersion,
  catalogueCode,
  initialApprovalStatus,
}: {
  familyId: string;
  generatorVersion: string;
  catalogueCode: string;
  initialApprovalStatus: FamilyApprovalStatus;
}) {
  const Widget = DYNAMIC_LESSON_WIDGETS[catalogueCode];
  const [seed, setSeed] = useState<string>(() => crypto.randomUUID());
  const [seedInput, setSeedInput] = useState(seed);
  const [inspection, setInspection] = useState<PreviewInspection | null>(null);
  const [inspectionError, setInspectionError] = useState<string | null>(null);
  const [batch, setBatch] = useState<PreviewInspection[] | null>(null);
  const [isBatching, setIsBatching] = useState(false);
  const [approvalStatus, setApprovalStatus] = useState(initialApprovalStatus);
  const [reviewNotes, setReviewNotes] = useState("");
  const [reviewPending, setReviewPending] = useState<"approve" | "reject" | null>(null);
  const [reviewError, setReviewError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    previewInspectInstance(familyId, catalogueCode, seed)
      .then((result) => {
        if (cancelled) return;
        setInspection(result);
        setInspectionError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setInspection(null);
        setInspectionError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      cancelled = true;
    };
  }, [familyId, catalogueCode, seed]);

  function applySeedInput() {
    if (seedInput.trim()) setSeed(seedInput.trim());
  }

  function randomizeSeed() {
    const next = crypto.randomUUID();
    setSeed(next);
    setSeedInput(next);
  }

  async function generateBatch() {
    setIsBatching(true);
    try {
      setBatch(await previewBatch(familyId, catalogueCode, 8));
    } finally {
      setIsBatching(false);
    }
  }

  async function handleApprove() {
    setReviewPending("approve");
    setReviewError(null);
    try {
      await approveExerciseFamily(familyId, generatorVersion, reviewNotes.trim() || undefined);
      setApprovalStatus("approved");
      setReviewNotes("");
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : String(err));
    } finally {
      setReviewPending(null);
    }
  }

  async function handleRequestChanges() {
    if (!reviewNotes.trim()) {
      setReviewError("Skriv en begrundelse, før du afviser/beder om ændringer.");
      return;
    }
    setReviewPending("reject");
    setReviewError(null);
    try {
      await requestExerciseFamilyChanges(familyId, generatorVersion, reviewNotes.trim());
      setApprovalStatus("needs_changes");
      setReviewNotes("");
    } catch (err) {
      setReviewError(err instanceof Error ? err.message : String(err));
    } finally {
      setReviewPending(null);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1">
          <label className="text-xs font-medium text-neutral-400 uppercase" htmlFor="preview-seed">
            Seed (reproducerbar — samme seed giver altid samme opgave)
          </label>
          <div className="flex gap-2">
            <input
              id="preview-seed"
              type="text"
              value={seedInput}
              onChange={(e) => setSeedInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") applySeedInput();
              }}
              className="w-72 rounded-lg border border-neutral-300 px-3 py-2 font-mono text-xs dark:border-neutral-700 dark:bg-neutral-900"
            />
            <Button variant="secondary" onClick={applySeedInput}>
              Generér
            </Button>
          </div>
        </div>
        <Button variant="secondary" onClick={randomizeSeed}>
          <Dices size={15} /> Ny tilfældig variant
        </Button>
        <Button variant="secondary" onClick={generateBatch} disabled={isBatching}>
          {isBatching ? <Loader2 size={15} className="animate-spin" /> : <ListPlus size={15} />} Generér 8 eksempler
        </Button>
      </div>

      {batch && (
        <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-neutral-50 text-neutral-500 dark:bg-neutral-800/50 dark:text-neutral-400">
              <tr>
                <th className="px-3 py-2">Spørgsmål</th>
                <th className="px-3 py-2">Forventet svar</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100 dark:divide-neutral-800">
              {batch.map((item) => (
                <tr key={item.seed}>
                  <td className="px-3 py-2 text-neutral-800 dark:text-neutral-200">{item.promptDa}</td>
                  <td className="px-3 py-2 font-mono text-neutral-500">{JSON.stringify(item.answerKey)}</td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      className="text-brand-600 hover:underline dark:text-brand-400"
                      onClick={() => {
                        setSeed(item.seed);
                        setSeedInput(item.seed);
                      }}
                    >
                      Brug dette seed
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <h3 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-white">Interaktiv forhåndsvisning (samme komponent som eleven ser)</h3>
          {Widget ? (
            <Widget key={seed} catalogueCode={catalogueCode} preview={{ familyId, seed }} />
          ) : (
            <p className="text-sm text-neutral-500 dark:text-neutral-400">Ingen widget er koblet til denne lektionskode i DYNAMIC_LESSON_WIDGETS endnu.</p>
          )}
        </div>

        <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
          <h3 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-white">Forventet svar, udregning og hints (kun synligt her)</h3>
          {inspectionError ? (
            <p className="text-sm text-red-600 dark:text-red-400">Validering fejlede: {inspectionError}</p>
          ) : !inspection ? (
            <p className="text-sm text-neutral-400">Genererer…</p>
          ) : (
            <div className="flex flex-col gap-3 text-sm">
              <Field label="Forventet svar (answer key)">
                <pre className="overflow-x-auto rounded-lg bg-neutral-50 p-2 text-xs dark:bg-neutral-800">{JSON.stringify(inspection.answerKey, null, 2)}</pre>
              </Field>
              <Field label="Udregningsvej / forklaring">
                <p className="text-neutral-700 dark:text-neutral-300">{inspection.explanationDa}</p>
              </Field>
              <Field label="Hints">
                {inspection.hintsDa.length === 0 ? (
                  <p className="text-neutral-400 italic">(ingen)</p>
                ) : (
                  <ul className="list-inside list-disc text-neutral-700 dark:text-neutral-300">
                    {inspection.hintsDa.map((h, i) => (
                      <li key={i}>{h}</li>
                    ))}
                  </ul>
                )}
              </Field>
              <Field label="Genererede matematiske parametre (rå)">
                <pre className="overflow-x-auto rounded-lg bg-neutral-50 p-2 text-xs dark:bg-neutral-800">{JSON.stringify(inspection.params, null, 2)}</pre>
              </Field>
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                Denne instans bestod family&apos;ens egen runtime-validering (ellers ville genereringen være fejlet med en fejl i stedet for at vise noget).
              </p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-neutral-200 p-4 dark:border-neutral-800">
        <h3 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-white">Godkendelse af denne family-version</h3>
        <p className="mb-3 text-sm text-neutral-500 dark:text-neutral-400">
          Nuværende status: <strong>{APPROVAL_LABELS_DA[approvalStatus]}</strong>. En godkendelse gælder hele familien ({familyId}@{generatorVersion}),
          ikke kun den viste variant, og bliver registreret med din konto og tidspunkt.
        </p>
        <textarea
          value={reviewNotes}
          onChange={(e) => setReviewNotes(e.target.value)}
          placeholder="Noter (krævet ved afvisning/ændringsanmodning, valgfrit ved godkendelse)"
          className="mb-3 w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
          rows={2}
        />
        {reviewError && <p className="mb-2 text-sm text-red-600 dark:text-red-400">{reviewError}</p>}
        <div className="flex gap-2">
          <Button onClick={handleApprove} disabled={reviewPending !== null}>
            {reviewPending === "approve" ? <Loader2 size={15} className="animate-spin" /> : <ShieldCheck size={15} />} Godkend family
          </Button>
          <Button variant="secondary" onClick={handleRequestChanges} disabled={reviewPending !== null}>
            {reviewPending === "reject" ? <Loader2 size={15} className="animate-spin" /> : <ShieldX size={15} />} Bed om ændringer
          </Button>
        </div>
      </div>
    </div>
  );
}

const APPROVAL_LABELS_DA: Record<FamilyApprovalStatus, string> = {
  approved: "godkendt",
  unreviewed: "registreret, uvurderet",
  needs_changes: "afvist, skal ændres",
  stale: "godkendt indhold er ændret siden — skal gennemgås igen",
};

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-neutral-400 uppercase">{label}</p>
      {children}
    </div>
  );
}
