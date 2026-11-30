import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { PlacementCheck } from "@/components/placement/PlacementCheckDynamic";

export default async function PlaceringPage() {
  await requireUser();

  return (
    <div className="mx-auto flex max-w-2xl flex-col gap-8">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href="/settings" className="hover:text-neutral-600 dark:hover:text-neutral-300">
            Studieprofil
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Øvelsesprøve</span>
        </p>
        <PageHeader
          section="Øvelsesprøve"
          title="Er du på det rette niveau?"
          subtitle="En kort, uformel øvelsesprøve i grundforløbets ligningsfærdigheder — ikke den officielle screeningstest."
        />
      </div>

      <PlacementCheck />

      <Link
        href="/settings"
        className="inline-flex items-center gap-1.5 self-start text-sm text-neutral-400 transition-colors hover:text-brand-600 dark:hover:text-brand-300"
      >
        <ArrowLeft size={14} /> Tilbage til Studieprofil
      </Link>
    </div>
  );
}
