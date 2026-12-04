import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { getMisconceptionPatterns, hasRecentlyImproved } from "@/lib/exercise-generation/misconception-patterns";
import { PageHeader } from "@/components/ui/PageHeader";
import { Card, IconBox } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { AlertTriangle, Sparkles } from "lucide-react";

const DATE_FORMAT = new Intl.DateTimeFormat("da-DK", { day: "numeric", month: "short", year: "numeric" });

export default async function MineFejlPage() {
  const user = await requireUser();
  const patterns = await getMisconceptionPatterns(user.id);
  const now = new Date();

  return (
    <div className="mx-auto flex max-w-4xl flex-col gap-8">
      <PageHeader
        section="Mine fejl"
        title="Mine fejl"
        subtitle="Mønstre i det, du er stødt på flere gange — ikke hver enkelt forkerte svar, men det, der går igen."
      />

      {patterns.length === 0 ? (
        <EmptyState
          icon={AlertTriangle}
          title="Ingen tilbagevendende mønstre endnu"
          body="Når en bestemt type fejl dukker op i mere end én opgave, samler vi den her, så du kan arbejde målrettet med den."
        />
      ) : (
        <div className="flex flex-col gap-3">
          {patterns.map((pattern) => {
            const improved = hasRecentlyImproved(pattern, now);
            return (
              <Card key={`${pattern.lessonId}::${pattern.misconceptionLabel}`} className="flex items-start gap-4">
                <IconBox icon={improved ? Sparkles : AlertTriangle} tone={improved ? "emerald" : "orange"} />
                <div className="flex-1">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <span className="text-[11px] font-medium tracking-wide text-neutral-400 uppercase">
                      {pattern.category} · {pattern.lessonTitleDa}
                    </span>
                    <span className="text-xs text-neutral-400">
                      Set {pattern.instanceCount} gange · sidst {DATE_FORMAT.format(pattern.lastSeenAt)}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-neutral-700 dark:text-neutral-200">{pattern.misconceptionLabel}</p>
                  {improved && (
                    <p className="mt-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      Det er et stykke tid siden, denne er dukket op igen — godt tegn.
                    </p>
                  )}
                  <Link
                    href={`/lessons/${pattern.lessonId}`}
                    className="mt-3 inline-flex items-center rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 transition-colors hover:bg-brand-100 dark:bg-brand-900/40 dark:text-brand-200 dark:hover:bg-brand-900"
                  >
                    Øv dig igen
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
