import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { intersectLines } from "@/components/math-board/graph-math";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.intersection-point.v1 — HF-MAT-C-10-16 ("Skæringspunkt
 * mellem to lineære funktioner"). Reuses `intersectLines` to VALIDATE
 * generated instances, the same authoritative helper
 * `function-intersection.find-point.v1` (HF-MAT-C-09-13) already uses —
 * but asks for a genuinely different step: that lesson tells the student
 * x already and asks only for y; this lesson's own manuscript requires
 * SOLVING f(x)=g(x) for x, unprompted — the harder, earlier step neither
 * that family nor `linear-equation.graphical-solve.v1` (which asks for x
 * but between only ONE line and a constant, not two full functions)
 * actually tests. The prompt asks only for the x-coordinate (the single
 * text-input architecture has no good way to grade a coordinate pair in
 * one shot) — buildExplanationDa still walks through finding y too, so
 * the student sees the complete method even though only x is graded.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type IntersectionPointParams = { a1: number; b1: number; a2: number; b2: number; solutionX: number; solutionY: number };

function buildCandidate(rng: Rng): IntersectionPointParams {
  let a1 = randInt(rng, -4, 4);
  if (a1 === 0) a1 = 2;
  let a2 = randInt(rng, -4, 4);
  if (a2 === a1) a2 = a1 + 1;
  if (a2 === 0) a2 = a1 > 0 ? -1 : 1;
  const b1 = randInt(rng, -6, 6);
  const solutionX = randInt(rng, -4, 4);
  const solutionY = a1 * solutionX + b1;
  const b2 = solutionY - a2 * solutionX;
  return { a1, b1, a2, b2, solutionX, solutionY };
}

function validateParams(params: IntersectionPointParams): string[] {
  const issues: string[] = [];
  if (params.a1 === params.a2) issues.push("a1 and a2 must differ");
  const intersection = intersectLines(params.a1, params.b1, params.a2, params.b2);
  if (intersection.kind !== "unique") issues.push("the two lines must have exactly one intersection");
  if (intersection.kind === "unique" && (Math.abs(intersection.x - params.solutionX) > 1e-9 || Math.abs(intersection.y - params.solutionY) > 1e-9)) {
    issues.push("stored solutionX/solutionY must match the lines' real intersection exactly");
  }
  if (Math.abs(params.solutionY) > 30) issues.push("solutionY kept to a reasonable size");
  return issues;
}

function lineLabel(a: number, b: number): string {
  const magnitude = Math.abs(a);
  const digits = magnitude === 1 ? "" : `${magnitude}`;
  const term = `${a < 0 ? "−" : ""}${digits}x`;
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

export const linearFunctionIntersectionPointFamily: ExerciseFamilyDefinition<IntersectionPointParams, DecimalField> = {
  familyId: "linear-function.intersection-point.v1",
  generatorVersion: "linear-function-intersection-point-v1",
  supportedLessonCodes: ["HF-MAT-C-10-16"],
  requiredConcepts: ["f-x-lig-g-x", "loes-ligningen-for-x"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IntersectionPointParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.intersection-point.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Recomputes x = (b2-b1)/(a1-a2) via the compute-engine CAS parser —
  // a genuinely different code path than validateParams's own use of
  // intersectLines.
  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`(${params.b2}-(${params.b1}))/(${params.a1}-(${params.a2}))`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `To lineære funktioner er givet ved f(x) = ${lineLabel(params.a1, params.b1)} og g(x) = ${lineLabel(params.a2, params.b2)}. Bestem x-koordinaten til skæringspunktet mellem graferne for f og g.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.solutionX, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    return (
      `I skæringspunktet er f(x)=g(x): ${lineLabel(params.a1, params.b1)} = ${lineLabel(params.a2, params.b2)}. Løser man denne ligning, fås x = ${params.solutionX}. ` +
      `Indsæt x = ${params.solutionX} i én af forskrifterne for at finde y: f(${params.solutionX}) = ${params.solutionY} (kontrol: g(${params.solutionX}) = ${params.solutionY} også). ` +
      `Skæringspunktet er altså (${params.solutionX}, ${params.solutionY}).`
    );
  },

  buildHintsDa() {
    return ["Sæt de to forskrifter lig med hinanden, f(x) = g(x), og løs den resulterende ligning for x."];
  },

  // The common coordinate swap: reporting y instead of x. Only a real
  // misconception when x and y genuinely differ.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.solutionX === params.solutionY) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (Math.abs(num - params.solutionY) < 1e-9) {
      return `Det ligner, du har svaret med y-koordinaten (${params.solutionY}) i stedet for x-koordinaten. Løs f(x)=g(x) for x FØRST — det er det, der bliver spurgt om her.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a1: 1, b1: 0, a2: -1, b2: 0, solutionX: 0, solutionY: 0 },
      { a1: 4, b1: 1, a2: -2, b2: 13, solutionX: 2, solutionY: 9 },
    ];
  },
};
