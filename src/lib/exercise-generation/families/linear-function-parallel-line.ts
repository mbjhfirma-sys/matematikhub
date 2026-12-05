import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-function.parallel-line.v1 — HF-MAT-C-10-14 ("Parallelle linjer").
 * The final arithmetic step (given a and a point, find b) is the same
 * back-substitution `linear-function.intercept-from-point.v1` already
 * teaches, but THIS lesson's own point is "parallel ⟹ same a, transferred
 * from a DIFFERENT, already-named line" — so the prompt always states a
 * full known function first and asks for the parallel one's own b,
 * rather than just stating "a=...". Kept as its own family (not an
 * extension of intercept-from-point) because that framing — not the
 * arithmetic — is what this lesson actually tests.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ParallelLineParams = { a: number; bKnown: number; x: number; y: number; bNew: number };

function buildCandidate(rng: Rng): ParallelLineParams {
  let a = randInt(rng, -5, 5);
  if (a === 0) a = 2;
  const bKnown = randInt(rng, -8, 8);
  let x = randInt(rng, -5, 5);
  if (x === 0) x = 1;
  let bNew = randInt(rng, -10, 10);
  if (bNew === bKnown) bNew = bKnown + 1;
  const y = a * x + bNew;
  return { a, bKnown, x, y, bNew };
}

function validateParams(params: ParallelLineParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (params.x === 0) issues.push("x must be nonzero — otherwise bNew is trivially the given y");
  if (params.bNew === params.bKnown) issues.push("bNew must differ from bKnown — the two lines must be genuinely distinct");
  if (params.y !== params.a * params.x + params.bNew) issues.push("y must equal a*x+bNew exactly");
  if (Math.abs(params.y) > 60) issues.push("coordinates kept small for a readable prompt");
  return issues;
}

function lineLabel(a: number, b: number): string {
  const term = a === 1 ? "x" : a === -1 ? "−x" : `${a}x`;
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

export const linearFunctionParallelLineFamily: ExerciseFamilyDefinition<ParallelLineParams, DecimalField> = {
  familyId: "linear-function.parallel-line.v1",
  generatorVersion: "linear-function-parallel-line-v1",
  supportedLessonCodes: ["HF-MAT-C-10-14"],
  requiredConcepts: ["parallelle-linjer", "samme-haeldning-ny-begyndelsesvaerdi"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ParallelLineParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.parallel-line.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    return verifyNumericExpressionValue(`${params.y}-(${params.a}*${params.x})`, answerKey.expected, 1e-9);
  },

  buildPromptDa(params) {
    return `En ret linje er givet ved f(x) = ${lineLabel(params.a, params.bKnown)}. En ny linje er PARALLEL med f og går gennem punktet (${params.x}, ${params.y}). Bestem den nye linjes begyndelsesværdi.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.bNew, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const ax = params.a * params.x;
    const axDisplay = ax < 0 ? `(${ax})` : `${ax}`;
    return (
      `Parallelle linjer har samme hældningskoefficient, så den nye linje har også a = ${params.a}. Indsæt punktet i f(x) = ax+b: ` +
      `${params.y} = ${params.a} · ${params.x} + b, altså ${params.y} = ${ax} + b. Så er b = ${params.y} − ${axDisplay} = ${params.bNew}. ` +
      `Den nye linje er h(x) = ${lineLabel(params.a, params.bNew)}.`
    );
  },

  buildHintsDa(params) {
    return [`Parallelle linjer har SAMME hældningskoefficient a = ${params.a} — overfør den, og brug punktet (${params.x}, ${params.y}) til at finde den nye begyndelsesværdi.`];
  },

  // A plausible specific slip: reusing the KNOWN line's own b instead of
  // computing a new one from the given point — i.e. treating "parallel"
  // as "the same line".
  buildMisconceptionFeedbackDa(params, studentValue) {
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (num === params.bKnown && params.bKnown !== params.bNew) {
      return `Det ligner, du har brugt den KENDTE linjes egen begyndelsesværdi (${params.bKnown}) direkte — parallelle linjer har samme a, men hver sin b. Du skal indsætte det NYE punkt i f(x)=ax+b og beregne den nye b.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 1, bKnown: 0, x: 1, y: 2, bNew: 1 },
      { a: -2, bKnown: 5, x: 3, y: -7, bNew: -1 },
    ];
  },
};
