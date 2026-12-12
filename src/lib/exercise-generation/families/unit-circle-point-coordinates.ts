import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField, OrderedListField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { pointOnUnitCircle, EXACT_UNIT_CIRCLE_ANGLES } from "@/lib/math/unit-circle";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * unit-circle.point-coordinates.v1 — HF-MAT-C-17-03 ("Hvad er
 * enhedscirklen?"). This lesson's own `excludedConcepts` explicitly rules
 * out reducing it to an ISOLATED cosinus or sinus reading (that is
 * 17-04/17-05's job) — the point here is the PAIR, (cos v, sin v)
 * together, so the answer key is a 2-element `OrderedListField` (x then
 * y, in that fixed order — no new answer-key kind needed, the same
 * generic `ordered_list` grading `power-equations.isolate-root.v1`
 * already exercises for `unordered_set` applies equally here, just order-
 * sensitive instead of order-free since x and y are NOT interchangeable).
 * Restricted to the 5 angles a Danish HF C textbook states without a
 * calculator (`EXACT_UNIT_CIRCLE_ANGLES`) — the manuscript's own
 * `workedExamples` never go beyond these.
 */

const NICE_ANGLES = [0, 30, 45, 60, 90] as const;

export type PointCoordinatesParams = { angleDegrees: (typeof NICE_ANGLES)[number] };

function buildCandidate(rng: Rng): PointCoordinatesParams {
  return { angleDegrees: pick(rng, NICE_ANGLES) };
}

function validateParams(params: PointCoordinatesParams): string[] {
  const issues: string[] = [];
  if (!EXACT_UNIT_CIRCLE_ANGLES.includes(params.angleDegrees)) issues.push("angleDegrees must be one of the 5 textbook angles (0, 30, 45, 60, 90)");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const unitCirclePointCoordinatesFamily: ExerciseFamilyDefinition<PointCoordinatesParams, OrderedListField> = {
  familyId: "unit-circle.point-coordinates.v1",
  generatorVersion: "unit-circle-point-coordinates-v1",
  supportedLessonCodes: ["HF-MAT-C-17-03"],
  requiredConcepts: ["punkt-paa-enhedscirklen-er-cos-v-sin-v"],
  initialStage: "answer",
  pedagogicalPurpose: ["concept_introduction", "guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PointCoordinatesParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("unit-circle.point-coordinates.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const liveX = Math.cos((params.angleDegrees * Math.PI) / 180);
    const liveY = Math.sin((params.angleDegrees * Math.PI) / 180);
    const [xField, yField] = answerKey.expected as DecimalField[];
    const xCheck = verifyByRecomputation(xField.expected, liveX, 0.02, "unit-circle.point-coordinates.v1 (x)");
    if (!xCheck.ok) return xCheck;
    return verifyByRecomputation(yField.expected, liveY, 0.02, "unit-circle.point-coordinates.v1 (y)");
  },

  buildPromptDa(params) {
    return `Punktet P ligger på enhedscirklen og svarer til vinklen ${params.angleDegrees}°. Angiv P's koordinater som (x; y) — altså (cos(${params.angleDegrees}°), sin(${params.angleDegrees}°)). Rund af til 2 decimaler.`;
  },

  buildAnswerKey(params): OrderedListField {
    const { x, y } = pointOnUnitCircle(params.angleDegrees);
    const field = (value: number): DecimalField => ({ kind: "decimal", expected: Math.round(value * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 });
    return { kind: "ordered_list", expected: [field(x), field(y)] };
  },

  buildExplanationDa(params) {
    const { x, y } = pointOnUnitCircle(params.angleDegrees);
    const sign = EXACT_UNIT_CIRCLE_ANGLES.includes(params.angleDegrees) ? "=" : "≈";
    const xStr = formatNumberDa(Math.round(x * 100) / 100);
    const yStr = formatNumberDa(Math.round(y * 100) / 100);
    return `Punktet P for vinklen ${params.angleDegrees}° har koordinaterne (cos(${params.angleDegrees}°), sin(${params.angleDegrees}°)) ${sign} (${xStr}; ${yStr}).`;
  },

  buildHintsDa() {
    return ["x-koordinaten for P er cosinus til vinklen, y-koordinaten er sinus til vinklen."];
  },

  boundaryParams() {
    return NICE_ANGLES.map((angleDegrees) => ({ angleDegrees }));
  },
};
