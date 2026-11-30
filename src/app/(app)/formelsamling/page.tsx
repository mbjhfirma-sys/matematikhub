import { requireUser } from "@/lib/auth/session";
import { PageHeader } from "@/components/ui/PageHeader";
import { FormelsamlingBrowser } from "@/components/formelsamling/FormelsamlingBrowser";
import { FORMELSAMLING_HF_C } from "@/lib/formelsamling/data";

export default async function FormelsamlingPage() {
  await requireUser();

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <PageHeader
        section="Formelsamling"
        title="Formelsamling"
        subtitle="De officielle formler for HF Matematik C — samme indhold som den formelsamling, du må bruge til eksamen."
      />
      <FormelsamlingBrowser sections={FORMELSAMLING_HF_C} />
    </div>
  );
}
