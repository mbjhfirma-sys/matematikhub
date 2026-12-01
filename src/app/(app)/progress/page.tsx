import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { getReadinessReport, getDueReviewQueue } from "@/lib/evidence/readiness";
import { STATE_LABELS } from "@/lib/evidence/labels";
import { PrintButton } from "@/components/progress/PrintButton";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { TrendingUp, RotateCcw } from "lucide-react";

const TALLY_ORDER = [
  "demonstrated_independent",
  "retained",
  "demonstrated_supported",
  "needs_practice",
  "not_assessed",
] as const;

const DATE_FORMAT = new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "short", year: "numeric" });

// Same tones as StateBadge, kept as tiles rather than pills here since the
// whole card is the status surface, not just a label inside it.
const TILE_STYLE: Record<string, string> = {
  not_assessed: "bg-neutral-50 border-neutral-200 text-neutral-500 dark:bg-neutral-900 dark:border-neutral-800",
  needs_practice: "bg-orange-50 border-orange-200 text-orange-800 dark:bg-orange-950 dark:border-orange-900 dark:text-orange-300",
  demonstrated_supported: "bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-950 dark:border-blue-900 dark:text-blue-300",
  demonstrated_independent: "bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-950 dark:border-emerald-900 dark:text-emerald-300",
  retained: "bg-brand-50 border-brand-200 text-brand-800 dark:bg-brand-900/30 dark:border-brand-800 dark:text-brand-300",
};

export default async function ProgressPage() {
  const user = await requireUser();
  const rows = await getReadinessReport(user.id);
  const reviewQueue = await getDueReviewQueue(user.id);

  const tally = new Map<string, number>();
  for (const row of rows) tally.set(row.state, (tally.get(row.state) ?? 0) + 1);

  const now = new Date();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <PageHeader
        section="Min udvikling"
        title="Min udvikling"
        subtitle="Ikke én samlet karakter — en oversigt over, hvad du konkret har vist for hvert emne."
        action={<PrintButton />}
      />

      {reviewQueue.length > 0 && (
        <Card className="border-amber-200 bg-amber-50 dark:border-amber-900 dark:bg-amber-950/40">
          <div className="flex items-center gap-2">
            <RotateCcw size={16} className="text-amber-700 dark:text-amber-300" />
            <h2 className="font-display font-bold text-amber-900 dark:text-amber-200">Klar til repetition</h2>
          </div>
          <p className="mt-1 text-sm text-amber-800 dark:text-amber-300">
            Du har tidligere vist, at du kan dette uden hjælp — nu er det tid til at bekræfte, at du stadig kan. Hver
            opgave er en ny, frisk opgave, ikke den samme som sidst.
          </p>
          <ul className="mt-3 flex flex-col gap-2">
            {reviewQueue.map((row) => (
              <li key={row.lessonId}>
                <Link
                  href={`/lessons/${row.lessonId}/demonstrate`}
                  className="flex items-center justify-between rounded-lg border border-amber-300 bg-white px-3.5 py-2.5 text-sm font-medium text-amber-900 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-neutral-900 dark:text-amber-200 dark:hover:bg-amber-950/60"
                >
                  <span>{row.lessonTitleDa}</span>
                  <span className="text-xs font-normal opacity-70">{row.category}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Card>
      )}

      <Card className="text-sm text-neutral-600 dark:text-neutral-400">
        <ul className="flex flex-col gap-1.5">
          <li>
            <strong className="text-neutral-800 dark:text-neutral-200">
              {STATE_LABELS.demonstrated_independent}
            </strong>{" "}
            — løst korrekt uden hjælp, flere gange, i forskellige opgaver.
          </li>
          <li>
            <strong className="text-neutral-800 dark:text-neutral-200">{STATE_LABELS.retained}</strong> — som
            ovenfor, og stadig korrekt ved en senere repetition.
          </li>
          <li>
            <strong className="text-neutral-800 dark:text-neutral-200">
              {STATE_LABELS.demonstrated_supported}
            </strong>{" "}
            — løst med hjælp (hints) eller i øvetilstand — et rigtigt skridt, men ikke bevis for, at du kan
            det uden støtte endnu.
          </li>
          <li>
            <strong className="text-neutral-800 dark:text-neutral-200">{STATE_LABELS.needs_practice}</strong>{" "}
            — forsøgt, men endnu ikke løst korrekt uden hjælp.
          </li>
          <li>
            <strong className="text-neutral-800 dark:text-neutral-200">{STATE_LABELS.not_assessed}</strong> —
            ikke prøvet endnu.
          </li>
        </ul>
      </Card>

      {rows.length === 0 ? (
        <EmptyState
          icon={TrendingUp}
          title="Ingen emner vurderet endnu"
          body="Gå i gang med en lektion for at se din udvikling her."
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-3">
            {TALLY_ORDER.filter((s) => (tally.get(s) ?? 0) > 0).map((state) => (
              <div
                key={state}
                className="rounded-lg border border-neutral-200 px-4 py-2 text-sm dark:border-neutral-800"
              >
                <span className="font-display font-bold text-neutral-900 dark:text-white">
                  {tally.get(state)}
                </span>{" "}
                <span className="text-neutral-500">{STATE_LABELS[state]}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {rows.map((row) => {
              const dueForReview = !!row.retainedCheckAt && row.retainedCheckAt <= now;
              return (
                <div
                  key={row.lessonId}
                  className={`flex flex-col gap-1 rounded-xl border p-3.5 ${TILE_STYLE[row.state] ?? TILE_STYLE.not_assessed}`}
                >
                  <span className="text-[11px] font-medium tracking-wide uppercase opacity-70">
                    {row.category}
                  </span>
                  <span className="text-sm font-medium leading-snug">{row.lessonTitleDa}</span>
                  <span className="mt-auto pt-2 text-xs">
                    {dueForReview ? (
                      <Link
                        href={`/lessons/${row.lessonId}/demonstrate`}
                        className="rounded-full bg-amber-100 px-2 py-0.5 font-medium text-amber-800 transition-colors hover:bg-amber-200 dark:bg-amber-900 dark:text-amber-200 dark:hover:bg-amber-800"
                      >
                        Klar til repetition
                      </Link>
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
        </>
      )}
    </div>
  );
}
