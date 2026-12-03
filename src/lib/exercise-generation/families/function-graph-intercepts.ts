import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { xIntercept } from "@/components/math-board/graph-math";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * function-graph.intercepts.v1 — HF-MAT-C-09-12 ("Nulpunkter og skæring
 * med akserne"). Reuses `graph-math.ts`'s own `xIntercept` directly — the
 * same authoritative formula the shared engine already provides, not a
 * second copy of "solve ax+b=0." Asks for EITHER the zero (nulpunkt) or
 * the y-intercept, never both at once, matching the manuscript's own
 * explicit point that these are two different things that are easy to
 * conflate (a zero is an x-value; the y-intercept is a full point whose
 * y-coordinate is f(0), and f(0) is not itself a zero).
 */
type InterceptTarget = "zero" | "y_intercept";

export type FunctionGraphInterceptsParams = { a: number; b: number; target: InterceptTarget };

function buildCandidate(rng: Rng): FunctionGraphInterceptsParams {
  let a = randInt(rng, -4, 4);
  if (a === 0) a = 2;
  // b chosen so the zero lands on an exact integer: b = -a * desiredZero.
  const desiredZero = randInt(rng, -5, 5);
  const b = -a * desiredZero;
  const target = pick(rng, ["zero", "y_intercept"] as const);
  return { a, b, target };
}

function validateParams(params: FunctionGraphInterceptsParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  const zero = xIntercept(params.a, params.b);
  if (zero === null || !Number.isInteger(zero)) issues.push("the zero must be an exact integer");
  if (Math.abs(params.b) > 20) issues.push("b kept to a reasonable size");
  return issues;
}

/** "x"/"−x" for |a|=1, never the literal "1x"/"−1x" a bare `${a}x` would
 * produce — confirmed reachable (a is drawn from -4..4 excluding 0, so
 * ±1 is a real case: an example generated during review showed
 * "f(x) = 1x − 1"). */
function lineLabel(a: number, b: number): string {
  const magnitude = Math.abs(a);
  const digits = magnitude === 1 ? "" : `${magnitude}`;
  const term = `${a < 0 ? "−" : ""}${digits}x`;
  if (b === 0) return term;
  return b > 0 ? `${term} + ${b}` : `${term} − ${Math.abs(b)}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const functionGraphInterceptsFamily: ExerciseFamilyDefinition<FunctionGraphInterceptsParams, DecimalField> = {
  familyId: "function-graph.intercepts.v1",
  generatorVersion: "function-graph-intercepts-v1",
  supportedLessonCodes: ["HF-MAT-C-09-12"],
  requiredConcepts: ["nulpunkt-f-x-lig-0", "skaering-med-y-aksen-x-lig-0"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FunctionGraphInterceptsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("function-graph.intercepts.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Recomputes -b/a directly (independent of the shared `xIntercept`
  // helper the generator itself calls for the "zero" case).
  referenceCheck(params, answerKey) {
    const recomputed = params.target === "zero" ? -params.b / params.a : params.b;
    return verifyByRecomputation(answerKey.expected, recomputed, 1e-9, "function-graph.intercepts");
  },

  buildPromptDa(params) {
    if (params.target === "zero") return `Funktionen f er givet ved f(x) = ${lineLabel(params.a, params.b)}. Bestem funktionens nulpunkt.`;
    return `Funktionen f er givet ved f(x) = ${lineLabel(params.a, params.b)}. Bestem grafens skæring med y-aksen (angiv kun y-værdien).`;
  },

  buildAnswerKey(params): DecimalField {
    const expected = params.target === "zero" ? xIntercept(params.a, params.b)! : params.b;
    return { kind: "decimal", expected, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.target === "zero") {
      const zero = xIntercept(params.a, params.b)!;
      return `Nulpunktet findes ved at løse f(x)=0: ${lineLabel(params.a, params.b)} = 0 giver x = ${zero}. Det er KUN x-værdien — skæringspunktet med x-aksen er (${zero}, 0).`;
    }
    return `Skæringen med y-aksen findes ved at sætte x=0: f(0) = ${params.a}·0${params.b >= 0 ? "+" : ""}${params.b} = ${params.b}. Punktet er (0, ${params.b}).`;
  },

  buildHintsDa(params) {
    if (params.target === "zero") return [`Sæt f(x) = 0 og løs ligningen ${lineLabel(params.a, params.b)} = 0 for x.`];
    return ["Sæt x = 0 ind i forskriften, og beregn f(0)."];
  },

  // The lesson's own central distinction: confusing the zero (x-value)
  // with the y-intercept (f(0)) — only a real misconception when the two
  // are genuinely different numbers for this instance.
  buildMisconceptionFeedbackDa(params, studentValue) {
    const zero = xIntercept(params.a, params.b)!;
    if (zero === params.b) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (params.target === "zero" && Math.abs(num - params.b) < 1e-9) {
      return `Det ligner, du har svaret med skæringen med y-aksen (f(0) = ${params.b}) i stedet for nulpunktet. Nulpunktet er den x-værdi, hvor f(x) = 0, altså x = ${zero}.`;
    }
    if (params.target === "y_intercept" && Math.abs(num - zero) < 1e-9) {
      return `Det ligner, du har svaret med nulpunktet (x = ${zero}) i stedet for skæringen med y-aksen. Skæringen med y-aksen findes ved x = 0, altså f(0) = ${params.b}.`;
    }
    return undefined;
  },
};
