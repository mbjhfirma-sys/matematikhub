"use client";

import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, AlertTriangle, CheckCircle2, Dices } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { TEACHING_MODE_WIDGETS } from "@/components/teaching/teaching-mode-widgets";
import { REMEDIATION_ILLUSTRATIONS } from "@/components/lessons/remediation-illustrations";
import { previewInspectInstance, type PreviewInspection } from "@/lib/exercise-studio/actions";
import type { FamilyApprovalStatus } from "@/lib/exercise-generation/family-approval";

/**
 * "VISUALIZATION STUDIO AND STUDENT LEARNING EXPANSION" directive, sections
 * 1–2: a browsable gallery over everything this app already has for
 * teaching visually — the `TeachingActivityDefinition` registry (real
 * interactive explorers, played here through their ACTUAL production
 * components from `TEACHING_MODE_WIDGETS`, never a screenshot or a
 * duplicated mockup) and the `REMEDIATION_ILLUSTRATIONS` registry (real
 * misconception-specific diagrams, previewed here with real generated
 * params and a reviewer-editable "studentValue" to simulate a wrong
 * answer). Deliberately reuses `previewInspectInstance` — the same
 * reviewer-gated server action `ExercisePreviewPanel` already uses, which
 * never touches `exercise_instances` or any mastery/XP table — so every
 * preview on this page is exactly as safe as the existing Exercise Studio.
 */

export type TeachingActivityLessonRef = { code: string; title: string };
export type TeachingActivityCard = {
  activityId: string;
  version: string;
  learningObjectiveDa: string;
  animationBehaviorDa: string;
  accessibilityNotesDa: string;
  allowedInteractionsDa: string[];
  lessons: TeachingActivityLessonRef[];
  hasWidget: boolean;
};

export type MisconceptionIllustrationCard = {
  familyId: string;
  generatorVersion: string;
  catalogueCode: string | null;
  lessonTitle: string | null;
  approvalStatus: FamilyApprovalStatus | null;
};

export type CoverageGap = { code: string; title: string; familyId: string };

const APPROVAL_LABELS_DA: Record<FamilyApprovalStatus, string> = {
  approved: "godkendt",
  unreviewed: "registreret, uvurderet",
  needs_changes: "afvist, skal ændres",
  stale: "godkendt indhold er ændret siden — skal gennemgås igen",
};

export function VisualizationStudioBrowser({
  teachingActivities,
  misconceptionIllustrations,
  coverageGaps,
}: {
  teachingActivities: TeachingActivityCard[];
  misconceptionIllustrations: MisconceptionIllustrationCard[];
  coverageGaps: CoverageGap[];
}) {
  return (
    <div className="flex flex-col gap-10">
      <section className="flex flex-col gap-4">
        <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
          Interaktive undervisningsaktiviteter ({teachingActivities.length})
        </h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {teachingActivities.map((activity) => (
            <TeachingActivityCardView key={activity.activityId} activity={activity} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">
          Misconception-illustrationer og simuleret forkert svar ({misconceptionIllustrations.length})
        </h2>
        <div className="flex flex-col gap-4">
          {misconceptionIllustrations.map((card) => (
            <MisconceptionCardView key={card.familyId} card={card} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-lg font-semibold text-neutral-900 dark:text-white">Dækningshuller i visualisering</h2>
        {coverageGaps.length === 0 ? (
          <p className="flex items-center gap-1.5 text-sm text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 size={15} /> Ingen fundet — hver godkendt, registreret familie har mindst én undervisningsaktivitet eller
            misconception-illustration.
          </p>
        ) : (
          <>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Godkendte, registrerede familier uden nogen interaktiv undervisningsaktivitet OG uden nogen misconception-illustration:
            </p>
            <ul className="flex flex-col gap-1.5">
              {coverageGaps.map((gap) => (
                <li key={gap.code} className="flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
                  <AlertTriangle size={14} className="shrink-0" />
                  <span className="font-mono text-xs">{gap.code}</span> — {gap.title}{" "}
                  <span className="font-mono text-xs text-amber-600 dark:text-amber-400">({gap.familyId})</span>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>
    </div>
  );
}

function TeachingActivityCardView({ activity }: { activity: TeachingActivityCard }) {
  const [open, setOpen] = useState(false);
  const Widget = activity.lessons.length > 0 ? TEACHING_MODE_WIDGETS[activity.lessons[0].code] : undefined;

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div>
        <p className="font-mono text-xs text-neutral-400">
          {activity.activityId} · {activity.version}
        </p>
        <p className="mt-1 text-sm text-neutral-800 dark:text-neutral-200">{activity.learningObjectiveDa}</p>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {activity.lessons.map((lesson) => (
          <span key={lesson.code} className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
            {lesson.code} · {lesson.title}
          </span>
        ))}
      </div>

      <Field label="Tilladte interaktioner">
        <ul className="list-inside list-disc text-xs text-neutral-600 dark:text-neutral-400">
          {activity.allowedInteractionsDa.map((item, i) => (
            <li key={i}>{item}</li>
          ))}
        </ul>
      </Field>

      <Field label="Animationsadfærd">
        <p className="text-xs text-neutral-600 dark:text-neutral-400">{activity.animationBehaviorDa}</p>
      </Field>

      <Field label="Tilgængelighed">
        <p className="text-xs text-neutral-600 dark:text-neutral-400">{activity.accessibilityNotesDa}</p>
      </Field>

      {Widget ? (
        <>
          <Button variant="secondary" onClick={() => setOpen((o) => !o)}>
            {open ? <ChevronUp size={15} /> : <ChevronDown size={15} />} {open ? "Luk forhåndsvisning" : "Åbn interaktiv forhåndsvisning"}
          </Button>
          {open && (
            <div className="rounded-lg border border-neutral-200 p-4 dark:border-neutral-800">
              <Widget key={activity.activityId} />
            </div>
          )}
        </>
      ) : (
        <p className="text-xs text-neutral-400 italic">Ingen widget registreret i TEACHING_MODE_WIDGETS for denne aktivitet endnu.</p>
      )}
    </div>
  );
}

function MisconceptionCardView({ card }: { card: MisconceptionIllustrationCard }) {
  const Illustration = REMEDIATION_ILLUSTRATIONS[card.familyId];
  const [seed, setSeed] = useState<string | null>(null);
  const [inspection, setInspection] = useState<PreviewInspection | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [studentValue, setStudentValue] = useState("");

  useEffect(() => {
    if (!card.catalogueCode || !seed) return;
    let cancelled = false;
    previewInspectInstance(card.familyId, card.catalogueCode, seed)
      .then((result) => {
        if (cancelled) return;
        setInspection(result);
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setInspection(null);
        setError(err instanceof Error ? err.message : String(err));
      });
    return () => {
      cancelled = true;
    };
  }, [card.familyId, card.catalogueCode, seed]);

  return (
    <div className="flex flex-col gap-3 rounded-xl border border-neutral-200 bg-white p-4 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-mono text-xs text-neutral-400">
            {card.familyId} · {card.generatorVersion}
          </p>
          <p className="text-sm text-neutral-800 dark:text-neutral-200">
            {card.catalogueCode ? (
              <>
                {card.catalogueCode} · {card.lessonTitle}
              </>
            ) : (
              <span className="text-neutral-400 italic">Ingen lektion fundet, der navngiver denne familie som kompatibel.</span>
            )}
          </p>
        </div>
        {card.approvalStatus && (
          <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300">
            {APPROVAL_LABELS_DA[card.approvalStatus]}
          </span>
        )}
      </div>

      {!Illustration ? (
        <p className="text-xs text-red-500">Intern fejl: ingen illustrationskomponent registreret for {card.familyId}.</p>
      ) : !card.catalogueCode ? null : (
        <>
          <div>
            <Button
              variant="secondary"
              onClick={() => setSeed(crypto.randomUUID())}
            >
              <Dices size={15} /> Generér nyt eksempel (nyt seed)
            </Button>
          </div>

          {error && <p className="text-sm text-red-600 dark:text-red-400">Fejl: {error}</p>}

          {inspection && Illustration && (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-medium text-neutral-400 uppercase" htmlFor={`student-value-${card.familyId}`}>
                  Simuleret elevsvar (frit input — opdaterer illustrationen live)
                </label>
                <input
                  id={`student-value-${card.familyId}`}
                  type="text"
                  value={studentValue}
                  onChange={(e) => setStudentValue(e.target.value)}
                  placeholder="f.eks. et forkert svar"
                  className="w-full rounded-lg border border-neutral-300 px-3 py-2 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                />
                <Illustration params={inspection.params} studentValue={studentValue} />
              </div>

              <div className="flex flex-col gap-3 text-sm">
                <Field label="Hints">
                  {inspection.hintsDa.length === 0 ? (
                    <p className="text-neutral-400 italic">(ingen)</p>
                  ) : (
                    <ul className="list-inside list-disc text-neutral-700 dark:text-neutral-300">
                      {inspection.hintsDa.map((h, i) => (
                        <li key={i}>{h}</li>
                      ))}
                    </ul>
                  )}
                </Field>
                <Field label="Udregningsvej / forklaring">
                  <p className="text-neutral-700 dark:text-neutral-300">{inspection.explanationDa}</p>
                </Field>
                <Field label="Forventet svar (answer key)">
                  <pre className="overflow-x-auto rounded-lg bg-neutral-50 p-2 text-xs dark:bg-neutral-800">{JSON.stringify(inspection.answerKey, null, 2)}</pre>
                </Field>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-medium text-neutral-400 uppercase">{label}</p>
      {children}
    </div>
  );
}
