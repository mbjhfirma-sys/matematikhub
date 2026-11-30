import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema";
import { getLessonPipelineStage } from "@/lib/curriculum-pipeline/status";
import { getLessonContextOrNull } from "@/lib/exercise-generation/lesson-contexts";
import { hasFamily, getFamily } from "@/lib/exercise-generation/registry";
import { registerAllFamilies } from "@/lib/exercise-generation/families/index";
import { getFamilyApprovalStatus } from "@/lib/exercise-generation/family-approval";
import { getManuscriptEntry } from "@/lib/exercise-studio/manifest";
import { ExercisePreviewPanel } from "@/components/exercise-studio/ExercisePreviewPanel";

registerAllFamilies();

/**
 * Exercise Studio v1 — lesson detail. Real manuscript text, the real
 * lesson-context record (if one has been extracted), and the real
 * registered family + its live approval status (if one exists) — nothing
 * on this page is placeholder or fabricated; an empty section means that
 * part of the pipeline genuinely hasn't reached this lesson yet, shown as
 * that fact, not hidden or faked.
 */
export default async function ExerciseStudioLessonPage({ params }: { params: Promise<{ catalogueCode: string }> }) {
  const { catalogueCode } = await params;
  const manuscript = getManuscriptEntry(catalogueCode);
  if (!manuscript) notFound();

  const [lesson] = await db.select({ id: lessons.id, titleDa: lessons.titleDa }).from(lessons).where(eq(lessons.catalogueCode, catalogueCode)).limit(1);
  const stage = lesson ? await getLessonPipelineStage(lesson.id) : "unprocessed";

  const context = getLessonContextOrNull(catalogueCode);
  const registeredFamilyId = context?.compatibleFamilyIds.find((id) => hasFamily(id));
  const family = registeredFamilyId ? getFamily(registeredFamilyId) : null;
  const approvalStatus = family ? await getFamilyApprovalStatus(family.familyId, family.generatorVersion) : null;

  return (
    <div className="flex flex-col gap-6">
      <Link href="/admin/exercise-studio" className="text-sm text-neutral-500 hover:text-neutral-700 dark:hover:text-neutral-300">
        ← Tilbage til oversigten
      </Link>

      <div>
        <p className="font-mono text-xs text-neutral-400">{catalogueCode}</p>
        <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">{manuscript.underemne}</h1>
        <p className="text-sm text-neutral-500 dark:text-neutral-400">
          Kapitel {manuscript.hovedemneNr}: {manuscript.hovedemne} · Statisk pipeline-status: <strong>{stage}</strong>
          {lesson && <> · Titel i DB: {lesson.titleDa}</>}
        </p>
      </div>

      <Section title="Læringsmål (fra manuskriptet)">
        <p className="text-sm text-neutral-700 dark:text-neutral-300">{manuscript.laeringsmaal}</p>
      </Section>

      <Section title="Originalt manuskript">
        <p className="whitespace-pre-wrap text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{manuscript.manuskrift}</p>
      </Section>

      <Section title={`Lesson context (${context ? context.reviewStatus : "findes ikke endnu"})`}>
        {context ? (
          <div className="flex flex-col gap-3 text-sm">
            <Field label="Learning objective" value={context.learningObjective} />
            <ListField label="Definitioner" items={context.definitions} />
            <ListField label="Begreber introduceret" items={context.conceptsIntroduced} />
            <ListField label="Formler" items={context.formulasTaught} />
            <ListField label="Notation" items={context.notationTaught} />
            <ListField label="Beregningsmetoder" items={context.calculationMethodsTaught} />
            <ListField label="Løste eksempler" items={context.workedExamples} />
            <ListField label="Forudsætninger" items={context.prerequisiteConcepts} />
            <ListField label="Udenfor denne lektions pensum" items={context.excludedConcepts} />
            <ListField label="Forventede kompetencer" items={context.expectedAbilities} />
            <ListField label="Kompatible familie-id'er" items={context.compatibleFamilyIds} mono />
          </div>
        ) : (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Ingen struktureret lesson context er udtrukket for denne lektion endnu.
          </p>
        )}
      </Section>

      <Section title="Dynamisk exercise family">
        {family ? (
          <div className="flex flex-col gap-2 text-sm">
            <Field label="Family ID" value={family.familyId} mono />
            <Field label="Generator version" value={family.generatorVersion} mono />
            <ListField label="Required concepts" items={[...family.requiredConcepts]} />
            <Field label="Godkendelsesstatus" value={approvalStatus ?? "unreviewed"} />
          </div>
        ) : context ? (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">
            Konteksten navngiver {context.compatibleFamilyIds.join(", ")} som kompatibel familie, men den er ikke bygget
            (registreret) endnu.
          </p>
        ) : (
          <p className="text-sm text-neutral-500 dark:text-neutral-400">Ingen lesson context, derfor ingen familie endnu.</p>
        )}
      </Section>

      {family && (
        <Section title="Forhåndsvisning, afprøvning og godkendelse">
          <ExercisePreviewPanel
            familyId={family.familyId}
            generatorVersion={family.generatorVersion}
            catalogueCode={catalogueCode}
            initialApprovalStatus={approvalStatus ?? "unreviewed"}
          />
        </Section>
      )}
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <h2 className="mb-3 text-sm font-semibold text-neutral-900 dark:text-white">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs font-medium text-neutral-400 uppercase">{label}</p>
      <p className={`text-neutral-800 dark:text-neutral-200 ${mono ? "font-mono text-xs" : ""}`}>{value}</p>
    </div>
  );
}

function ListField({ label, items, mono }: { label: string; items: string[]; mono?: boolean }) {
  return (
    <div>
      <p className="text-xs font-medium text-neutral-400 uppercase">{label}</p>
      {items.length === 0 ? (
        <p className="text-neutral-400 italic">(ingen)</p>
      ) : (
        <ul className={`list-inside list-disc text-neutral-800 dark:text-neutral-200 ${mono ? "font-mono text-xs" : ""}`}>
          {items.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      )}
    </div>
  );
}
