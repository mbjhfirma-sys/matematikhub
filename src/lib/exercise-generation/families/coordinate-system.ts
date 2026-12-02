import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { PointAnswerKey } from "@/lib/math/point";

/**
 * coordinate-system.plot-point.v1 — HF-MAT-C-09-04 ("Koordinatsystemet").
 * The first family built on `drawDraggablePoint` (directive H item 4's own
 * "wire the existing draggable-point capability into real exercise
 * families") — the student drags/nudges a point until it sits at the
 * given coordinates; the widget submits its final position as "x,y",
 * graded by `gradePoint` against an exact-integer-grid answer (tolerance
 * 0.5, matching the snap-to-grid interaction — a point can only ever
 * land on a whole-number cell).
 */
export type CoordinatePlotParams = { targetX: number; targetY: number };

function buildCandidate(rng: Rng): CoordinatePlotParams {
  // Zero is deliberately included for both axes (the manuscript's own
  // "a point on the y-axis has x-coordinate 0" case) but excluded from
  // BOTH being zero at once — origo itself is too trivial a target.
  let targetX = randInt(rng, -5, 5);
  const targetY = randInt(rng, -5, 5);
  if (targetX === 0 && targetY === 0) targetX = randInt(rng, 1, 5);
  return { targetX, targetY };
}

function validateParams(params: CoordinatePlotParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.targetX) || !Number.isInteger(params.targetY)) issues.push("both coordinates must be integers");
  if (params.targetX === 0 && params.targetY === 0) issues.push("origo alone is too trivial a target");
  if (Math.abs(params.targetX) > 5 || Math.abs(params.targetY) > 5) issues.push("coordinates kept within the board's own small viewBounds");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const coordinateSystemPlotPointFamily: ExerciseFamilyDefinition<CoordinatePlotParams, PointAnswerKey> = {
  familyId: "coordinate-system.plot-point.v1",
  generatorVersion: "coordinate-system-plot-point-v1",
  supportedLessonCodes: ["HF-MAT-C-09-04"],
  requiredConcepts: ["koordinatsystemets-opbygning", "koordinaternes-raekkefoelge"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): CoordinatePlotParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("coordinate-system.plot-point.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  noIndependentCheckNeeded: "the answer key is a direct echo of targetX/targetY — the student places a point AT the given coordinates, there is no derived value to independently re-check",

  buildPromptDa(params) {
    return `Placér punktet A med koordinaterne (${params.targetX}, ${params.targetY}) i koordinatsystemet.`;
  },

  buildAnswerKey(params): PointAnswerKey {
    return { kind: "point", x: params.targetX, y: params.targetY, tolerance: 0.5 };
  },

  buildExplanationDa(params) {
    const xStep = params.targetX === 0 ? "Du bliver på y-aksen, da x-koordinaten er 0." : `${Math.abs(params.targetX)} enheder ${params.targetX > 0 ? "til højre" : "til venstre"}`;
    const yStep = params.targetY === 0 ? "Du bliver på x-aksen, da y-koordinaten er 0." : `${Math.abs(params.targetY)} enheder ${params.targetY > 0 ? "op" : "ned"}`;
    return `Fra origo går du først ${xStep}, og derefter ${yStep}. Punktet (${params.targetX}, ${params.targetY}) ligger dér.`;
  },

  buildHintsDa(params) {
    return [
      "Start i origo. Det første tal i koordinaterne fortæller, hvor langt du skal gå VANDRET (til højre hvis positiv, til venstre hvis negativ).",
      `Gå først ${Math.abs(params.targetX)} enheder ${params.targetX >= 0 ? "til højre" : "til venstre"}, og derefter ${Math.abs(params.targetY)} enheder ${params.targetY >= 0 ? "op" : "ned"}.`,
    ];
  },

  // The classic mistake this lesson exists to correct: swapping x and y
  // (moving vertically first using the wrong number, or placing (y,x)
  // instead of (x,y)) — only a real misconception when x != y for this
  // instance.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.targetX === params.targetY) return undefined;
    const match = String(studentValue)
      .trim()
      .match(/^(-?\d+(?:[.,]\d+)?)\s*,\s*(-?\d+(?:[.,]\d+)?)$/);
    if (!match) return undefined;
    const x = parseFloat(match[1].replace(",", "."));
    const y = parseFloat(match[2].replace(",", "."));
    if (Math.round(x) === params.targetY && Math.round(y) === params.targetX) {
      return `Det ligner, du har byttet om på koordinaterne — du har placeret (${params.targetY}, ${params.targetX}) i stedet for (${params.targetX}, ${params.targetY}). Det første tal er altid den VANDRETTE koordinat.`;
    }
    return undefined;
  },
};
