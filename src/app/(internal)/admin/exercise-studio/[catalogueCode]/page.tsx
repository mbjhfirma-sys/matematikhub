import Link from "next/link";
import { notFound } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { lessons } from "@/lib/db/schema";
import { getLessonPipelineStage } from "@/lib/curriculum-pipeline/status";
import { getLessonContextOrNull } from "@/lib/exercise-generation/lesson-contexts";
import { hasFamily, getFamily } from "@/lib/exercise-generation/registry";
import { registerAllFamilies } from "@/lib/exercise-generation/families/index";
import { getFamilyApprovalStatus, getLatestFamilyApprovalRecord } from "@/lib/exercise-generation/family-approval";
import type { MathVerificationResult } from "@/lib/exercise-generation/quality/math-verification";
import type { AiReviewResult } from "@/lib/exercise-generation/quality/ai-review";
import type { ClaudeCodeReviewReport } from "@/lib/exercise-generation/quality/claude-code-review";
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
  const approvalRecord = family ? await getLatestFamilyApprovalRecord(family.familyId, family.generatorVersion) : null;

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

      {family && approvalRecord && (
        <Section title={`Seneste beslutning (${APPROVAL_SOURCE_LABELS_DA[approvalRecord.approvalSource] ?? approvalRecord.approvalSource}) — ${approvalRecord.decision}`}>
          <AutomatedQaRecord record={approvalRecord} />
        </Section>
      )}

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

/**
 * Autonomous QA directive §8 — the dashboard must show, not just a
 * godkendt/afvist label, WHY: the deterministic math-verification result
 * and the AI educational review's own structured findings, so a human
 * deciding whether to override an automated decision has the same
 * information the gate itself acted on, not a black box.
 */
const APPROVAL_SOURCE_LABELS_DA: Record<string, string> = {
  human: "menneskelig reviewer",
  automated: "automatisk QA, Anthropic API",
  claude_code_review: "automatisk QA, Claude Code-gennemgang",
};

function AutomatedQaRecord({
  record,
}: {
  record: { reviewer: string; approvalSource: string; decidedAt: Date; notes: string | null; mathVerification: unknown; aiReviewFindings: unknown; aiModel: string | null };
}) {
  const math = record.mathVerification as MathVerificationResult | null;
  const isClaudeCodeReview = record.approvalSource === "claude_code_review";
  // Both shapes carry {verdict, findings, summary} identically — only
  // WHERE the model id lives differs (top-level for the Anthropic-API
  // shape, under .reviewer for the Claude Code report schema, which also
  // carries fields the API shape doesn't: reviewedLessonCodes,
  // knownLimitations).
  const ai = record.aiReviewFindings as (AiReviewResult & ClaudeCodeReviewReport) | null;
  const reviewModel = isClaudeCodeReview ? ai?.reviewer?.model : ai?.model;
  const reviewSectionLabel = isClaudeCodeReview ? "Claude Code-gennemgang" : "AI-baseret fagdidaktisk review";
  return (
    <div className="flex flex-col gap-4 text-sm">
      <Field label="Afgjort af" value={`${record.reviewer} · ${record.decidedAt.toLocaleString("da-DK")}`} />
      {record.notes && <Field label="Opsummering" value={record.notes} />}

      {math && (
        <div>
          <p className="text-xs font-medium text-neutral-400 uppercase">Deterministisk matematisk verifikation</p>
          <p className="text-neutral-800 dark:text-neutral-200">
            {math.passed ? "Bestået" : "Ikke bestået"} — {math.samplesChecked} stikprøver, {math.issues.length} fund.
          </p>
          {math.issues.length > 0 && (
            <ul className="mt-1 list-inside list-disc text-neutral-700 dark:text-neutral-300">
              {math.issues.slice(0, 10).map((issue, i) => (
                <li key={i}>
                  <span className="font-mono text-xs text-neutral-400">{issue.stage}</span> — {issue.detail}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {ai && (
        <div>
          <p className="text-xs font-medium text-neutral-400 uppercase">{reviewSectionLabel} ({reviewModel})</p>
          <p className="text-neutral-800 dark:text-neutral-200">Vurdering: {ai.verdict}</p>
          <ul className="mt-1 flex flex-col gap-1">
            {ai.findings.map((finding, i) => (
              <li key={i} className="text-neutral-700 dark:text-neutral-300">
                <span
                  className={`mr-1.5 inline-block rounded px-1.5 py-0.5 text-xs font-medium ${
                    finding.severity === "blocking"
                      ? "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400"
                      : finding.severity === "minor"
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400"
                        : "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400"
                  }`}
                >
                  {finding.severity}
                </span>
                <strong>{finding.criterion}:</strong> {finding.note}
              </li>
            ))}
          </ul>
          {isClaudeCodeReview && ai.knownLimitations && ai.knownLimitations.length > 0 && (
            <p className="mt-2 text-xs text-neutral-500 dark:text-neutral-400">
              Kendte begrænsninger: {ai.knownLimitations.join("; ")}
            </p>
          )}
        </div>
      )}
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
