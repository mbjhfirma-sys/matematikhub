import { requireUser } from "@/lib/auth/session";
import { getReadinessReport } from "@/lib/evidence/readiness";
import { STATE_LABELS } from "@/lib/evidence/labels";
import { PrintButton } from "@/components/progress/PrintButton";

const TALLY_ORDER = [
  "demonstrated_independent",
  "retained",
  "demonstrated_supported",
  "needs_practice",
  "not_assessed",
] as const;

const DATE_FORMAT = new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "short", year: "numeric" });

export default async function ProgressPage() {
  const user = await requireUser();
  const rows = await getReadinessReport(user.id);

  const tally = new Map<string, number>();
  for (const row of rows) tally.set(row.state, (tally.get(row.state) ?? 0) + 1);

  const now = new Date();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Fremskridt</h1>
        <PrintButton />
      </div>

      <div className="rounded-md border border-neutral-200 p-4 text-sm text-neutral-600 dark:border-neutral-800 dark:text-neutral-400">
        <p>
          Dette er en oversigt over, hvad du har vist for hvert emne — ikke én samlet karakter
          eller procent. Hvert emne har sin egen status:
        </p>
        <ul className="mt-2 flex flex-col gap-1">
          <li>
            <strong>{STATE_LABELS.demonstrated_independent}</strong> — løst korrekt uden hjælp, flere
            gange, i forskellige opgaver.
          </li>
          <li>
            <strong>{STATE_LABELS.retained}</strong> — som ovenfor, og stadig korrekt ved en senere
            repetition.
          </li>
          <li>
            <strong>{STATE_LABELS.demonstrated_supported}</strong> — løst med hjælp (hints) eller i
            øvetilstand — et rigtigt skridt, men ikke bevis for, at du kan det uden støtte endnu.
          </li>
          <li>
            <strong>{STATE_LABELS.needs_practice}</strong> — forsøgt, men endnu ikke løst korrekt uden
            hjælp.
          </li>
          <li>
            <strong>{STATE_LABELS.not_assessed}</strong> — ikke prøvet endnu.
          </li>
        </ul>
      </div>

      <div className="flex flex-wrap gap-3">
        {TALLY_ORDER.filter((s) => (tally.get(s) ?? 0) > 0).map((state) => (
          <div
            key={state}
            className="rounded-md border border-neutral-200 px-4 py-2 text-sm dark:border-neutral-800"
          >
            <span className="font-semibold">{tally.get(state)}</span>{" "}
            <span className="text-neutral-500">{STATE_LABELS[state]}</span>
          </div>
        ))}
        {rows.length === 0 && (
          <p className="text-neutral-500">Ingen emner vurderet endnu — gå i gang med en lektion.</p>
        )}
      </div>

      {rows.length > 0 && (
        <table className="w-full border-collapse text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-neutral-500 dark:border-neutral-800">
              <th className="py-2 pr-4 font-medium">Emne</th>
              <th className="py-2 pr-4 font-medium">Kategori</th>
              <th className="py-2 pr-4 font-medium">Status</th>
              <th className="py-2 pr-4 font-medium">Senest opdateret</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const dueForReview = !!row.retainedCheckAt && row.retainedCheckAt <= now;
              return (
                <tr key={row.lessonId} className="border-b border-neutral-100 dark:border-neutral-900">
                  <td className="py-2 pr-4">{row.lessonTitleDa}</td>
                  <td className="py-2 pr-4 text-neutral-500">{row.category}</td>
                  <td className="py-2 pr-4">
                    {dueForReview ? (
                      <span className="rounded-full bg-amber-100 px-2 py-0.5 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        Klar til repetition
                      </span>
                    ) : (
                      <>
                        {STATE_LABELS[row.state] ?? row.state}
                        {row.hintUsedFlag && (
                          <span className="ml-1 text-xs text-neutral-400">(med hjælp)</span>
                        )}
                      </>
                    )}
                  </td>
                  <td className="py-2 pr-4 text-neutral-500">{DATE_FORMAT.format(row.updatedAt)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </div>
  );
}
