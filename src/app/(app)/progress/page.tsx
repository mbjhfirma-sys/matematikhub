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

// Color encodes state; the label text is always shown too (never color
// alone), so the tile stays meaningful printed in grayscale.
const TILE_STYLE: Record<string, string> = {
  not_assessed: "bg-neutral-100 border-neutral-200 text-neutral-500 dark:bg-neutral-900 dark:border-neutral-800",
  needs_practice: "bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-950 dark:border-orange-900 dark:text-orange-300",
  demonstrated_supported: "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950 dark:border-blue-900 dark:text-blue-300",
  demonstrated_independent: "bg-green-50 border-green-200 text-green-800 dark:bg-green-950 dark:border-green-900 dark:text-green-300",
  retained: "bg-emerald-50 border-emerald-300 text-emerald-900 dark:bg-emerald-950 dark:border-emerald-800 dark:text-emerald-300",
};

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
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {rows.map((row) => {
            const dueForReview = !!row.retainedCheckAt && row.retainedCheckAt <= now;
            return (
              <div
                key={row.lessonId}
                className={`flex flex-col gap-1 rounded-md border p-3 ${TILE_STYLE[row.state] ?? TILE_STYLE.not_assessed}`}
              >
                <span className="text-[11px] uppercase tracking-wide opacity-70">{row.category}</span>
                <span className="text-sm font-medium leading-snug">{row.lessonTitleDa}</span>
                <span className="mt-auto pt-2 text-xs">
                  {dueForReview ? (
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800 dark:bg-amber-900 dark:text-amber-200">
                      Klar til repetition
                    </span>
                  ) : (
                    <>
                      {STATE_LABELS[row.state] ?? row.state}
                      {row.hintUsedFlag && <span className="opacity-70"> · med hjælp</span>}
                    </>
                  )}
                </span>
                <span className="text-[11px] opacity-60">{DATE_FORMAT.format(row.updatedAt)}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
