import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { PointAnswerKey } from "@/lib/math/point";

/**
 * regression.data-table-point.v1 — HF-MAT-C-13-02 ("Data og
 * punktplot"). Genuinely distinct from `coordinate-system.plot-point.v1`
 * (HF-MAT-C-09-04), whose own prompt states coordinates directly — this
 * lesson's own point is reading a value OUT of a small data table FIRST,
 * then placing the corresponding point. Reuses the SAME point-placement
 * widget/answer-kind, so y-values are kept within the shared widget's
 * own fixed board bounds ([0,6] — `GeneratedPointPlacementExercise.tsx`'s
 * `BOARD_BOUNDS=6`, a real constraint confirmed the hard way this
 * session while fixing two sibling families' own targetY bugs), scaled
 * down from the manuscript's own larger sandwich-count numbers but the
 * same "read a table, plot the point" ability either way.
 */

const N_POINTS = 5;
const MAX_GENERATION_ATTEMPTS = 40;

export type DataTablePointParams = { ys: number[]; targetIndex: number };

function buildCandidate(rng: Rng): DataTablePointParams {
  const base = randInt(rng, 0, 2);
  const ys: number[] = [];
  let y = base;
  for (let i = 0; i < N_POINTS; i++) {
    ys.push(y);
    y = y + randInt(rng, -1, 2);
  }
  const targetIndex = randInt(rng, 0, N_POINTS - 1);
  return { ys, targetIndex };
}

function validateParams(params: DataTablePointParams): string[] {
  const issues: string[] = [];
  if (params.ys.length !== N_POINTS) issues.push(`exactly ${N_POINTS} y-values required`);
  if (params.ys.some((y) => !Number.isInteger(y) || y < 0 || y > 6)) issues.push("every y-value must be an integer within the board's own [0,6] viewBounds");
  if (params.targetIndex < 0 || params.targetIndex >= N_POINTS) issues.push("targetIndex out of range");
  return issues;
}

function formatTable(ys: number[]): string {
  const xRow = ys.map((_, i) => String(i)).join("  |  ");
  const yRow = ys.map((y) => String(y)).join("  |  ");
  return `x:    ${xRow}\ny:    ${yRow}`;
}

export const regressionDataTablePointFamily: ExerciseFamilyDefinition<DataTablePointParams, PointAnswerKey> = {
  familyId: "regression.data-table-point.v1",
  generatorVersion: "regression-data-table-point-v1",
  supportedLessonCodes: ["HF-MAT-C-13-02"],
  requiredConcepts: ["samhoerende-x-y-vaerdier", "punktplot"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): DataTablePointParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.data-table-point.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  noIndependentCheckNeeded: "the answer key is a direct echo of the table's own targetIndex-th (x,y) pair — there is no derived value to independently re-check",

  buildPromptDa(params) {
    return `Her er en lille tabel med data:\n${formatTable(params.ys)}\n\nPlacér punktet, der svarer til x = ${params.targetIndex}.`;
  },

  buildAnswerKey(params): PointAnswerKey {
    return { kind: "point", x: params.targetIndex, y: params.ys[params.targetIndex], tolerance: 0.5 };
  },

  buildExplanationDa(params) {
    return `I tabellen står der y = ${params.ys[params.targetIndex]} ved x = ${params.targetIndex}. De sammenhørende værdier giver punktet (${params.targetIndex}, ${params.ys[params.targetIndex]}).`;
  },

  buildHintsDa(params) {
    return [`Find kolonnen i tabellen, hvor x = ${params.targetIndex}, og aflæs den tilhørende y-værdi direkte derunder.`];
  },

  // A plausible specific slip: reading the WRONG column (the one right
  // before the asked-for x), a table-lookup off-by-one — only a real
  // misconception when that actually gives a different y-value.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.targetIndex === 0) return undefined;
    const match = String(studentValue)
      .trim()
      .match(/^(-?\d+(?:[.,]\d+)?)\s*,\s*(-?\d+(?:[.,]\d+)?)$/);
    if (!match) return undefined;
    const x = Math.round(parseFloat(match[1].replace(",", ".")));
    const y = Math.round(parseFloat(match[2].replace(",", ".")));
    const prevY = params.ys[params.targetIndex - 1];
    if (prevY === params.ys[params.targetIndex]) return undefined;
    if (x === params.targetIndex && y === prevY) {
      return `Det ligner, du har aflæst y-værdien fra den FORRIGE kolonne (x = ${params.targetIndex - 1}) i stedet for x = ${params.targetIndex}. Find den rigtige kolonne i tabellen igen.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { ys: [1, 3, 2, 4, 5], targetIndex: 2 },
      { ys: [5, 4, 4, 3, 1], targetIndex: 0 },
    ];
  },
};
