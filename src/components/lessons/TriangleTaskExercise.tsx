"use client";

import { useState } from "react";
import { CheckCircle2, ListChecks } from "lucide-react";
import { TriangleBoard } from "@/components/lessons/TriangleBoard";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { submitInteractiveExercise } from "@/lib/lessons/content-block-actions";
import type { ClientInteractiveExerciseContent } from "@/lib/lessons/content-blocks";
import type { GradedResult } from "@/components/lessons/GradedBlockSteps";
import {
  ROLE_NAME_DA,
  RELATIONSHIP_NAME_DA,
  roleLetters,
  solveTriangleTask,
  triangleVertexCoordinates,
  describeScenarioDa,
  correctRelationship,
  type TriangleSideRole,
} from "@/lib/validation/triangle-task";

type Content = Extract<ClientInteractiveExerciseContent, { kind: "triangle_task" }>;
type Step = "identify" | "relationship" | "calculate";

const ROLE_OPTIONS: TriangleSideRole[] = ["opposite", "adjacent", "hypotenuse"];
const RELATIONSHIP_OPTIONS: ("sin" | "cos" | "tan")[] = ["sin", "cos", "tan"];

// A genuine 3-stage interaction (Part 4.2's own worked example: identify the
// relevant side -> pick the trig relationship -> calculate), not a flat
// form — each stage is graded and revealed server-side before the next
// unlocks, and the "confirmed so far" summary grows as the student passes
// each one, like a scaffolded proof rather than a single bulk submission.
export function TriangleTaskExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Content;
  onGraded: (result: GradedResult) => void;
}) {
  const sides = solveTriangleTask(content);
  const letters = roleLetters(content);
  const coords = sides
    ? triangleVertexCoordinates(content, sides)
    : ({ A: { x: 0, y: 0 }, B: { x: 4, y: 0 }, C: { x: 0, y: 3 } } as const);

  const [step, setStep] = useState<Step>("identify");
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [calcValue, setCalcValue] = useState("");

  const knownLetter = letters[content.knownSideRole];
  const unknownLetter = letters[content.unknownSideRole];
  const relationshipUsed = correctRelationship(content.knownSideRole, content.unknownSideRole);

  async function submitStep(value: string) {
    setIsChecking(true);
    setFeedbackText(null);
    try {
      const res = await submitInteractiveExercise(blockId, { kind: "triangle_task", step, value, hintUsed });
      if (res.kind !== "triangle_task") return;
      if (res.isCorrect) {
        if (step === "identify") setStep("relationship");
        else if (step === "relationship") setStep("calculate");
        else {
          setIsComplete(true);
          onGraded({ correctCount: 1, totalCount: 1 });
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

  if (!sides) return null; // malformed content — the publish-gate (validate.ts) should never let this through

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Trekant-udforsker" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>
      <p className="text-sm text-neutral-600 dark:text-neutral-400">{describeScenarioDa(content)}</p>

      {isComplete ? (
        explanationDa && <FeedbackLine isCorrect text={explanationDa} />
      ) : (
        <>
          <TriangleBoard givens={content} coords={coords} />

          <div className="flex flex-col gap-2 text-sm text-emerald-700 dark:text-emerald-400">
            {step !== "identify" && (
              <p className="flex items-center gap-1.5">
                <CheckCircle2 size={14} /> Side {unknownLetter} er {ROLE_NAME_DA[content.unknownSideRole]}.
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
                Side {unknownLetter} er ukendt. Hvilken rolle har side {unknownLetter} set fra vinkel {content.givenAngleVertex}?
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
          <HintBlock hints={[content.hintDa]} onShow={() => setHintUsed(true)} />
        </>
      )}
    </div>
  );
}
