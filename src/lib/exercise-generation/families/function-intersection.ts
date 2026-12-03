import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { intersectLines } from "@/components/math-board/graph-math";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * function-intersection.find-point.v1 — HF-MAT-C-09-13 ("Skæring mellem
 * to funktioner"). Reuses `intersectLines` directly — the exact same
 * authoritative function `linear-equation.graphical-solve.v1`
 * (HF-MAT-C-05-11) already proved out — but asks for a genuinely
 * different target: HF-MAT-C-05-11 asks only for the solution x; this
 * lesson's own manuscript explicitly insists BOTH coordinates matter
 * ("eleven skal forstå betydningen af både x- og y-koordinaten"), so
 * this family asks for the shared y-value given that x is already known
 * — a distinct skill, not a duplicate of the earlier lesson.
 */
export type FunctionIntersectionParams = { a1: number; b1: number; a2: number; b2: number; solutionX: number; solutionY: number };

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): FunctionIntersectionParams {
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

function validateParams(params: FunctionIntersectionParams): string[] {
  const issues: string[] = [];
  if (params.a1 === params.a2) issues.push("a1 and a2 must differ");
  const intersection = intersectLines(params.a1, params.b1, params.a2, params.b2);
  if (intersection.kind !== "unique") issues.push("the two lines must have exactly one intersection");
  if (intersection.kind === "unique" && (Math.abs(intersection.x - params.solutionX) > 1e-9 || Math.abs(intersection.y - params.solutionY) > 1e-9)) {
    issues.push("stored solutionX/solutionY must match the lines' real intersection exactly");
  }
  if (Math.abs(params.solutionY) > 20) issues.push("solutionY kept to a reasonable size");
  return issues;
}

/** "x"/"−x" for |a|=1, never the literal "1x"/"−1x" a bare `${a}x` would
 * produce — confirmed reachable (a1/a2 are drawn from -4..4 excluding
 * 0, so ±1 is a real case: an example generated during review showed
 * "f(x) = 1x − 2"). */
function lineLabel(a: number, b: number): string {
  const magnitude = Math.abs(a);
  const digits = magnitude === 1 ? "" : `${magnitude}`;
  const term = `${a < 0 ? "−" : ""}${digits}x`;
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

export const functionIntersectionFindPointFamily: ExerciseFamilyDefinition<FunctionIntersectionParams, DecimalField> = {
  familyId: "function-intersection.find-point.v1",
  generatorVersion: "function-intersection-find-point-v1",
  supportedLessonCodes: ["HF-MAT-C-09-13"],
  requiredConcepts: ["f-x-lig-g-x", "skaeringspunktets-begge-koordinater"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionIntersectionParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-intersection.find-point.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Checks BOTH lines independently evaluate to the claimed y at the
  // given solutionX — not via `intersectLines`, which `validateParams`
  // already uses.
  referenceCheck(params, answerKey) {
    const viaF = verifyNumericExpressionValue(`${params.a1}*${params.solutionX}+${params.b1}`, answerKey.expected, 1e-9);
    if (!viaF.ok) return viaF;
    return verifyNumericExpressionValue(`${params.a2}*${params.solutionX}+${params.b2}`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `To funktioner er givet ved f(x) = ${lineLabel(params.a1, params.b1)} og g(x) = ${lineLabel(params.a2, params.b2)}. Du har allerede fundet, at f(x) = g(x) netop når x = ${params.solutionX}. Hvad er den fælles funktionsværdi (y-koordinaten) i skæringspunktet?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.solutionY, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    return `Indsæt x = ${params.solutionX} i én af forskrifterne: f(${params.solutionX}) = ${params.a1}·${params.solutionX}${params.b1 >= 0 ? "+" : ""}${params.b1} = ${params.solutionY}. Kontrol i g: g(${params.solutionX}) = ${params.a2}·${params.solutionX}${params.b2 >= 0 ? "+" : ""}${params.b2} = ${params.solutionY} — samme værdi. Skæringspunktet er (${params.solutionX}, ${params.solutionY}).`;
  },

  buildHintsDa(params) {
    return [`Indsæt x = ${params.solutionX} i én af de to forskrifter (f eller g) for at finde den fælles y-værdi.`];
  },

  // The lesson's own central point: the solution x is NOT itself the
  // y-coordinate — a student who stops after finding x and reports it
  // again (instead of substituting back in) would answer solutionX.
  // Only a real misconception when x and y genuinely differ.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.solutionX === params.solutionY) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (Math.abs(num - params.solutionX) < 1e-9) {
      return `Det ligner, du har svaret med x-værdien (${params.solutionX}) igen, i stedet for at indsætte den i en af forskrifterne for at finde den FÆLLES funktionsværdi. Skæringspunktet har to koordinater — du har allerede x, nu skal du finde y.`;
    }
    return undefined;
  },
};
