import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getMockExamAvailability } from "@/lib/mock-exam/service";
import { PageHeader } from "@/components/ui/PageHeader";
import { MockExamRunner } from "@/components/mock-exam/MockExamRunnerDynamic";

export default async function SkriftligOvelsesprovePage() {
  const user = await requireUser();
  const availability = await getMockExamAvailability(user.id);
  if (!availability) notFound();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href="/exam-center" className="hover:text-neutral-600 dark:hover:text-neutral-300">
            Eksamenscenter
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Blandet øvelsesprøve</span>
        </p>
        <PageHeader
          section="Blandet øvelsesprøve"
          title={`Blandet øvelsesprøve — ${availability.displayName}`}
          subtitle="En tidsbegrænset, blandet opgavesamling med alle de opgavetyper, der findes i systemet lige nu for dit niveau — ikke en fuld kopi af den officielle eksamens længde."
        />
      </div>

      <MockExamRunner availability={availability} />

      <Link
        href="/exam-center"
        className="inline-flex items-center gap-1.5 self-start text-sm text-neutral-400 transition-colors hover:text-brand-600 dark:hover:text-brand-300"
      >
        <ArrowLeft size={14} /> Tilbage til Eksamenscenter
      </Link>
    </div>
  );
}
