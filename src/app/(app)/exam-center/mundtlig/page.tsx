import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { requireUser } from "@/lib/auth/session";
import { getOralExamContext } from "@/lib/oral-exam/service";
import { PageHeader } from "@/components/ui/PageHeader";
import { OralExamPrep } from "@/components/oral-exam/OralExamPrep";

export default async function MundtligEksamenPage() {
  const user = await requireUser();
  const context = await getOralExamContext(user.id);
  if (!context) notFound();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div>
        <p className="text-sm text-neutral-400">
          <Link href="/exam-center" className="hover:text-neutral-600 dark:hover:text-neutral-300">
            Eksamenscenter
          </Link>
          <span className="mx-1.5">›</span>
          <span className="text-neutral-600 dark:text-neutral-300">Mundtlig eksamen</span>
        </p>
        <PageHeader
          section="Mundtlig eksamen"
          title={`Mundtlig eksamen — ${context.displayName}`}
          subtitle={`${context.prepMinutes} minutters forberedelse og ${context.examMinutes} minutters eksamination, ligesom den rigtige eksamen. Spørgsmålsbanken har ${context.bankSize} spørgsmål.`}
        />
      </div>

      <OralExamPrep context={context} />

      <Link
        href="/exam-center"
        className="inline-flex items-center gap-1.5 self-start text-sm text-neutral-400 transition-colors hover:text-brand-600 dark:hover:text-brand-300"
      >
        <ArrowLeft size={14} /> Tilbage til Eksamenscenter
      </Link>
    </div>
  );
}
