"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ListChecks, Clock } from "lucide-react";
import { TriangleBoard } from "@/components/lessons/TriangleBoard";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, ExercisePrompt, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import {
  getOrCreateActiveInstance,
  submitGeneratedTriangleAnswer,
  markGeneratedHintUsed,
} from "@/lib/exercise-generation/actions";
import type { ClientExerciseInstance } from "@/lib/exercise-generation/instance-store";
import {
  ROLE_NAME_DA,
  RELATIONSHIP_NAME_DA,
  roleLetters,
  solveTriangleTask,
  triangleVertexCoordinates,
  correctRelationship,
  type TriangleTaskGivens,
  type TriangleSideRole,
} from "@/lib/validation/triangle-task";

const ROLE_OPTIONS: TriangleSideRole[] = ["opposite", "adjacent", "hypotenuse"];
const RELATIONSHIP_OPTIONS: ("sin" | "cos" | "tan")[] = ["sin", "cos", "tan"];

/**
 * The real, runtime-generated student-facing delivery path (master prompt's
 * explicit "connect the generator to actual student-facing lesson
 * delivery" requirement) — every exercise here comes from
 * `getOrCreateActiveTriangleInstance` (seeded generation -> runtime
 * validation -> persisted `exercise_instances` row), never a fixed
 * pre-generated `lesson_content_blocks` record. Deliberately a SEPARATE
 * component from `TriangleTaskExercise.tsx` (which still renders the
 * hand-authored/package-imported *static* triangle_task content) rather
 * than merging the two: the data source and persistence model genuinely
 * differ (a mutable, resumable `exercise_instances` row here vs. a fixed,
 * published content block there), and forcing one component to branch
 * between them would obscure which path is which.
 *
 * On mount, resumes whatever instance the server reports as active for
 * this student+lesson — initializing `step`/`isComplete` directly from the
 * persisted `stage`/`isComplete` fields, not a hardcoded starting state.
 * This is what makes a browser refresh resume the same exercise and the
 * same progress on it, closing the gap the static `TriangleTaskExercise`
 * still has (see `MATHHUB_QA_REPORT.md`'s fourth addendum).
 */
export function GeneratedTriangleExercise({
  catalogueCode,
  onGraded,
  preview,
  practiceRoundId,
}: {
  catalogueCode: string;
  /** Called once completion is reached (including a resumed, already-complete
   * instance) — lets a host step tracker (LessonStepPath) mark this step done
   * without needing its own copy of the completion logic. */
  onGraded?: () => void;
  preview?: { familyId: string; seed: string };
  /** Set only when rendered inside a guided practice round (PracticeSession)
   * — see its own comment for why. */
  practiceRoundId?: string;
}) {
  const [loadState, setLoadState] = useState<"loading" | "not_approved" | "ready">("loading");
  const [instance, setInstance] = useState<ClientExerciseInstance | null>(null);
  const [step, setStep] = useState<"identify" | "relationship" | "calculate">("identify");
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [calcValue, setCalcValue] = useState("");

  useEffect(() => {
    if (isComplete) onGraded?.();
  }, [isComplete, onGraded]);

  useEffect(() => {
    let cancelled = false;
    getOrCreateActiveInstance(catalogueCode, preview, "practise", practiceRoundId).then((result) => {
      if (cancelled) return;
      if (result.status === "not_approved") {
        setLoadState("not_approved");
        return;
      }
      setInstance(result.instance);
      setStep((result.instance.stage as "identify" | "relationship" | "calculate") ?? "identify");
      setIsComplete(result.instance.isComplete);
      setHintUsed(result.instance.hintUsed);
      if (result.instance.explanationDa) setExplanationDa(result.instance.explanationDa);
      setLoadState("ready");
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `preview` is a fresh object literal on every parent render; its own familyId/seed fields are the real, stable dependency
  }, [catalogueCode, preview?.familyId, preview?.seed, practiceRoundId]);

  if (loadState === "loading") {
    return (
      <div className="flex items-center gap-2 text-sm text-neutral-500 dark:text-neutral-400">
        <Clock size={15} className="animate-pulse" /> Henter øvelse…
      </div>
    );
  }

  if (loadState === "not_approved") {
    return (
      <div className="rounded-xl border border-dashed border-neutral-300 p-4 text-sm text-neutral-600 dark:border-neutral-700 dark:text-neutral-400">
        Denne dynamisk genererede øvelsestype afventer stadig pædagogisk godkendelse og vises derfor ikke for elever endnu.
      </div>
    );
  }

  if (!instance) return null;
  const params = instance.params as TriangleTaskGivens;
  const sides = solveTriangleTask(params);
  const letters = roleLetters(params);
  const coords = sides
    ? triangleVertexCoordinates(params, sides)
    : ({ A: { x: 0, y: 0 }, B: { x: 4, y: 0 }, C: { x: 0, y: 3 } } as const);
  if (!sides) return null; // runtime-validated at generation time — should never happen

  const knownLetter = letters[params.knownSideRole];
  const unknownLetter = letters[params.unknownSideRole];
  const relationshipUsed = correctRelationship(params.knownSideRole, params.unknownSideRole);

  async function submitStep(value: string) {
    setIsChecking(true);
    setFeedbackText(null);
    try {
      const res = await submitGeneratedTriangleAnswer(
        instance!.id,
        step === "calculate"
          ? { step: "calculate", value }
          : step === "relationship"
            ? { step: "relationship", value: value as "sin" | "cos" | "tan" }
            : { step: "identify", value: value as TriangleSideRole },
      );
      if (res.isCorrect) {
        if (step === "identify") setStep("relationship");
        else if (step === "relationship") setStep("calculate");
        else {
          setIsComplete(true);
          if (res.explanationDa) setExplanationDa(res.explanationDa);
        }
      } else if (step === "identify") {
        setFeedbackText("Ikke den rolle — se på figuren: rører siden ved den opgivne vinkel, og er den hypotenusen?");
      } else if (step === "relationship") {
        setFeedbackText("Den relation forbinder ikke de to sider, du har brug for her.");
      } else {
        setFeedbackText("Det er ikke den rigtige længde — tjek din udregning og prøv igen.");
      }
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      {preview && <ExerciseLabel label={`${instance.familyId} (dynamisk genereret)`} />}
      <ExercisePrompt>{instance.promptDa}</ExercisePrompt>

      {isComplete ? (
        explanationDa && <FeedbackLine isCorrect text={explanationDa} />
      ) : (
        <>
          <TriangleBoard givens={params} coords={coords} />

          <div className="flex flex-col gap-2 text-sm text-emerald-700 dark:text-emerald-400">
            {step !== "identify" && (
              <p className="flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Side {unknownLetter} er {ROLE_NAME_DA[params.unknownSideRole]}.
              </p>
            )}
            {step === "calculate" && relationshipUsed && (
              <p className="flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Du bruger {RELATIONSHIP_NAME_DA[relationshipUsed]}.
              </p>
            )}
          </div>

          {step === "identify" && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                Side {unknownLetter} er ukendt. Hvilken rolle har side {unknownLetter} set fra vinkel {params.givenAngleVertex}?
              </p>
              <div className="flex flex-wrap gap-2">
                {ROLE_OPTIONS.map((role) => (
                  <Button key={role} variant="secondary" onClick={() => submitStep(role)} disabled={isChecking}>
                    {ROLE_NAME_DA[role]}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {step === "relationship" && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">
                Du kender side {knownLetter} og søger side {unknownLetter}. Hvilken trigonometrisk relation forbinder dem?
              </p>
              <div className="flex flex-wrap gap-2">
                {RELATIONSHIP_OPTIONS.map((rel) => (
                  <Button key={rel} variant="secondary" onClick={() => submitStep(rel)} disabled={isChecking}>
                    {RELATIONSHIP_NAME_DA[rel]}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {step === "calculate" && (
            <div className="flex flex-col gap-2">
              <p className="text-sm text-neutral-700 dark:text-neutral-300">Beregn side {unknownLetter} i cm (afrundet til 1 decimal).</p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  inputMode="decimal"
                  value={calcValue}
                  onChange={(e) => setCalcValue(e.target.value)}
                  placeholder={`${unknownLetter} = ?`}
                  className="w-32 rounded-lg border border-neutral-300 px-3 py-2 text-sm transition-colors focus:border-brand-400 focus:outline-none dark:border-neutral-700 dark:bg-neutral-900"
                />
                <Button onClick={() => submitStep(calcValue)} disabled={isChecking || !calcValue.trim()} isLoading={isChecking}>
                  <ListChecks size={15} /> Tjek
                </Button>
              </div>
            </div>
          )}

          {feedbackText && <FeedbackLine isCorrect={false} text={feedbackText} />}
          <HintBlock
            hints={instance.hintsDa}
            onShow={() => {
              if (!hintUsed) {
                setHintUsed(true);
                markGeneratedHintUsed(instance.id).catch(() => {
                  // Best-effort — a failed persist here only means a later
                  // completion might under-count hint usage by one
                  // instance; never worth surfacing as a user-facing error.
                });
              }
            }}
          />
        </>
      )}
    </div>
  );
}
