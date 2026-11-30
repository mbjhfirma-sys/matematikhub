"use client";

import { useRef, useState } from "react";
import { ListChecks, Target } from "lucide-react";
import { GeoGebraApplet, type GeoGebraApi } from "@/components/geogebra/GeoGebraApplet";
import { Button } from "@/components/ui/Button";
import { ExerciseLabel, FeedbackLine, HintBlock } from "@/components/lessons/exercise-ui";
import { submitInteractiveExercise } from "@/lib/lessons/content-block-actions";
import type { ClientInteractiveExerciseContent } from "@/lib/lessons/content-blocks";
import type { GradedResult } from "@/components/lessons/GradedBlockSteps";

type Content = Extract<ClientInteractiveExerciseContent, { kind: "graph_task" }>;

function buildSetupCommands(content: Content): string[] {
  const commands: string[] = [];
  for (const p of content.parameters) {
    commands.push(`${p.name}=Slider(${p.min},${p.max},${p.step})`);
  }
  commands.push(`f(x)=${content.functionTemplate}`);
  // Colored via the applet's native `colors` prop below (SetColor isn't a
  // valid evalCommand string — see GeoGebraApplet.tsx's own comment).
  content.targetPoints.forEach((pt, i) => commands.push(`P${i + 1}=(${pt.x},${pt.y})`));
  return commands;
}

// A genuinely manipulable interaction (Part 4.1): the student drags
// GeoGebra sliders — created natively in the applet's own graphics view,
// not a React-rendered control — and watches f(x)'s graph update live and
// in sync, rather than typing a final answer into a field. The applet's
// dependency system (f(x)=a*x+b referencing live sliders a,b) does the
// "representation stays in sync with the manipulated state" work on its
// own; nothing here re-implements that.
export function GraphTaskExercise({
  blockId,
  content,
  onGraded,
}: {
  blockId: string;
  content: Content;
  onGraded: (result: GradedResult) => void;
}) {
  const apiRef = useRef<GeoGebraApi | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const [explanationDa, setExplanationDa] = useState<string | null>(null);
  const [feedbackText, setFeedbackText] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);

  async function handleCheck() {
    const api = apiRef.current;
    if (!api) return;
    setIsChecking(true);
    try {
      const parameterValues: Record<string, number> = {};
      for (const p of content.parameters) {
        parameterValues[p.name] = api.getValue(p.name);
      }
      const res = await submitInteractiveExercise(blockId, { kind: "graph_task", parameterValues, hintUsed });
      if (res.kind !== "graph_task") return;
      setIsComplete(res.isComplete);
      if (res.isComplete) {
        onGraded({ correctCount: 1, totalCount: 1 });
        if (res.explanationDa) setExplanationDa(res.explanationDa);
      } else {
        const readout = content.parameters.map((p) => `${p.name} = ${parameterValues[p.name]}`).join(", ");
        setFeedbackText(`Endnu ikke — med ${readout} går grafen ikke gennem alle de markerede punkter. Prøv at justere skyderne.`);
      }
    } finally {
      setIsChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <ExerciseLabel label="Udforsk grafen" />
      <p className="font-medium text-neutral-900 dark:text-white">{content.promptDa}</p>
      <p className="flex items-center gap-1.5 text-sm text-neutral-600 dark:text-neutral-400">
        <Target size={14} className="text-brand-500" />
        Mål: grafen skal gå gennem {content.targetPoints.map((p) => `(${p.x}, ${p.y})`).join(" og ")}.
      </p>

      {isComplete ? (
        explanationDa && <FeedbackLine isCorrect text={explanationDa} />
      ) : (
        <>
          <div className="overflow-hidden rounded-xl border border-neutral-200 dark:border-neutral-800">
            <GeoGebraApplet
              appName="classic"
              setupCommands={buildSetupCommands(content)}
              viewBounds={content.viewBounds}
              showAlgebraInput={false}
              colors={Object.fromEntries(content.targetPoints.map((_, i) => [`P${i + 1}`, [200, 40, 40] as [number, number, number]]))}
              onReady={(api) => {
                apiRef.current = api;
              }}
            />
          </div>

          {feedbackText && <FeedbackLine isCorrect={false} text={feedbackText} />}

          <HintBlock hints={[content.hintDa]} onShow={() => setHintUsed(true)} />

          <Button onClick={handleCheck} disabled={isChecking} isLoading={isChecking} className="self-start">
            <ListChecks size={15} /> Tjek grafen
          </Button>
        </>
      )}
    </div>
  );
}
