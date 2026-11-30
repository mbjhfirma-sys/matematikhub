import Link from "next/link";
import { notFound } from "next/navigation";
import { eq, and } from "drizzle-orm";
import { Compass, NotebookPen, Target, PenLine, ArrowRight, Calculator, ExternalLink, Mic, ListChecks } from "lucide-react";
import { db } from "@/lib/db";
import { lessons, skills, skillEvidence, users, trackLessonMappings } from "@/lib/db/schema";
import { requireUser } from "@/lib/auth/session";
import { getOrCreateNote } from "@/lib/notes/actions";
import { skillHasRoundBank } from "@/lib/rounds/service";
import { getPublishedPrerequisites } from "@/lib/curriculum/prerequisites";
import { getLessonSource } from "@/lib/curriculum/source";
import { getRelatedCalculators } from "@/lib/calculators/related";
import { categoryIcon } from "@/lib/lessons/category-icon";
import { VideoOrPlaceholder } from "@/components/lessons/VideoOrPlaceholder";
import { NotesEditor } from "@/components/notes/NotesEditor";
import { PreviewActivity } from "@/components/lessons/PreviewActivity";
import { STATE_LABELS } from "@/lib/evidence/labels";
import { IconBox } from "@/components/ui/Card";
import { StateBadge } from "@/components/ui/StateBadge";

export default async function LessonPage({
  params,
}: {
  params: Promise<{ lessonId: string }>;
}) {
  const { lessonId } = await params;
  const user = await requireUser();

  const [lesson] = await db.select().from(lessons).where(eq(lessons.id, lessonId)).limit(1);
  if (!lesson) notFound();

  const [skill] = await db.select().from(skills).where(eq(skills.lessonId, lesson.id)).limit(1);

  const [evidence] = skill
    ? await db
        .select()
        .from(skillEvidence)
        .where(and(eq(skillEvidence.userId, user.id), eq(skillEvidence.skillId, skill.id)))
        .limit(1)
    : [undefined];

  const note = await getOrCreateNote(lesson.id);
  const prerequisites = skill ? await getPublishedPrerequisites(skill.id, user.id) : [];
  const relatedCalculators = getRelatedCalculators(lesson.catalogueCode);
  const isDraft = lesson.status !== "published";

  const [fullUser] = await db.select().from(users).where(eq(users.id, user.id)).limit(1);
  const source = await getLessonSource(lesson.id, fullUser?.trackId ?? null);

  const [mapping] = fullUser?.trackId
    ? await db
        .select({ writtenExamStatus: trackLessonMappings.writtenExamStatus })
        .from(trackLessonMappings)
        .where(and(eq(trackLessonMappings.trackId, fullUser.trackId), eq(trackLessonMappings.lessonId, lesson.id)))
        .limit(1)
    : [undefined];
  const isWrittenExcluded = mapping?.writtenExamStatus === "excluded";
  const hasRoundBank = skill ? await skillHasRoundBank(skill.id) : false;

  const modes = lesson.writtenPracticeConfig
    ? [{ href: "respond", icon: PenLine, tone: "emerald" as const, title: "Besvar opgaven", body: "Skriv din fulde besvarelse — forudsætninger, metode, udregning og konklusion." }]
    : [
        { href: "practise", icon: NotebookPen, tone: "emerald" as const, title: "Øv dig", body: "Skriv dine egne mellemregninger. Få et hint, når du har brug for det." },
        { href: "demonstrate", icon: Target, tone: "fuchsia" as const, title: "Vis hvad du kan", body: "Løs en ny opgave uden hjælp." },
        ...(hasRoundBank
          ? [
              {
                href: "runde",
                icon: ListChecks,
                tone: "brand" as const,
                title: "Tag en runde",
                body: "Seks spørgsmål ad gangen. Alle seks skal være rigtige for at bestå.",
              },
            ]
          : []),
      ];

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8">
      <p className="text-sm text-neutral-400">
        <Link href="/courses" className="hover:text-neutral-600 dark:hover:text-neutral-300">
          Mine kurser
        </Link>
        <span className="mx-1.5">›</span>
        <span className="text-neutral-600 dark:text-neutral-300">{lesson.titleDa}</span>
      </p>

      <div className="flex items-start gap-4">
        <IconBox icon={categoryIcon(lesson.category)} size={48} />
        <div>
          <p className="text-xs font-semibold tracking-wide text-neutral-400 uppercase">{lesson.category}</p>
          <h1 className="font-display text-2xl font-bold text-neutral-900 dark:text-white">{lesson.titleDa}</h1>
          <p className="mt-1 max-w-2xl text-neutral-500">{lesson.objectiveDa}</p>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            {isDraft ? (
              <span className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400">
                Fagligt arbejdsudkast
              </span>
            ) : (
              <StateBadge state={evidence?.state ?? "not_assessed"} />
            )}
            {isWrittenExcluded && (
              <span
                className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"
                title="Indgår ikke i den skriftlige eksamen på dit niveau — kun i den mundtlige"
              >
                <Mic size={11} /> Kun mundtlig eksamen
              </span>
            )}
            {prerequisites.map((p) => (
              <Link
                key={p.lessonId}
                href={`/lessons/${p.lessonId}`}
                className="inline-flex items-center gap-1 rounded-full border border-neutral-300 px-3 py-1 text-xs text-neutral-600 transition-colors hover:border-brand-300 hover:text-brand-700 dark:border-neutral-700 dark:text-neutral-400 dark:hover:border-brand-700 dark:hover:text-brand-300"
              >
                Forudsætning: {p.titleDa} · {STATE_LABELS[p.evidenceState] ?? p.evidenceState}
              </Link>
            ))}
          </div>
          {source && (
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-2 inline-flex items-center gap-1 text-xs text-neutral-400 transition-colors hover:text-brand-600 dark:hover:text-brand-300"
            >
              Kilde: {source.title}
              {source.sectionRef ? ` · ${source.sectionRef}` : ""}
              <ExternalLink size={11} />
            </a>
          )}
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-[2fr_1fr]">
        {isDraft ? (
          <div className="flex flex-col gap-6">
            <div className="rounded-xl border border-dashed border-neutral-300 p-5 text-sm text-neutral-500 dark:border-neutral-700">
              Denne lektion er endnu ikke fuldt udviklet — forklaring, øvelser og eksempler er på vej. Prøv
              smagsprøven nedenfor, mens du venter.
            </div>
            <PreviewActivity catalogueCode={lesson.catalogueCode} activityKey={lesson.activityKey} titleDa={lesson.titleDa} />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <VideoOrPlaceholder videoUrl={lesson.videoUrl} titleDa={lesson.titleDa} />

            <div className={`grid gap-3 ${modes.length === 1 ? "" : "sm:grid-cols-2"}`}>
              <Link
                href={`/lessons/${lesson.id}/explore`}
                className="group flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-5 transition-colors hover:border-brand-200 dark:border-neutral-800 dark:bg-neutral-900"
              >
                <div className="flex items-center justify-between">
                  <IconBox icon={Compass} />
                  <ArrowRight size={16} className="text-neutral-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500" />
                </div>
                <div>
                  <p className="font-medium text-neutral-900 dark:text-white">Udforsk</p>
                  <p className="mt-0.5 text-sm text-neutral-500">Forstå idéen med forklaringer og eksempler.</p>
                </div>
              </Link>

              {modes.map((m) => (
                <Link
                  key={m.href}
                  href={`/lessons/${lesson.id}/${m.href}`}
                  className="group flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-5 transition-colors hover:border-brand-200 dark:border-neutral-800 dark:bg-neutral-900"
                >
                  <div className="flex items-center justify-between">
                    <IconBox icon={m.icon} tone={m.tone} />
                    <ArrowRight size={16} className="text-neutral-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand-500" />
                  </div>
                  <div>
                    <p className="font-medium text-neutral-900 dark:text-white">{m.title}</p>
                    <p className="mt-0.5 text-sm text-neutral-500">{m.body}</p>
                  </div>
                </Link>
              ))}
            </div>

            {relatedCalculators.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 text-sm text-neutral-500">
                <Calculator size={15} />
                Tjek dine svar med:
                {relatedCalculators.map((calc) => (
                  <Link
                    key={calc.slug}
                    href={`/calculators/${calc.slug}`}
                    className="font-medium text-brand-600 hover:underline dark:text-brand-300"
                  >
                    {calc.titleDa}
                  </Link>
                ))}
              </div>
            )}
          </div>
        )}

        <NotesEditor lessonId={lesson.id} initialContent={note.content} />
      </div>
    </div>
  );
}
