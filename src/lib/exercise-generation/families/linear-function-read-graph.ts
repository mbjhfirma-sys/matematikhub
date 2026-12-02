import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * linear-function.read-graph.v1 — HF-MAT-C-10-05 ("Aflæsning af a og b på
 * grafen"). Reuses `SingleFunctionGraphBoard` exactly as chapter 9's
 * function-graph.read-value.v1/find-input.v1 already do (formula hidden,
 * the graph is the only source of the answer — verified the same way
 * those were: the prompt is asserted to never contain "f(x) =").
 *
 * The lesson's own learning objective names BOTH skills together
 * (determine b by the y-axis crossing, determine a from the vertical/
 * horizontal change between two points) — rather than splitting them
 * into two families the way chapter 9 split read-value/find-input (those
 * are genuinely opposite directions of the same operation; a and b are
 * two different quantities, not opposite directions of one), each
 * generated instance asks for exactly ONE of the two, chosen at
 * generation time, so a student sees both skills across repeated
 * practice without either question conflating them.
 */

const MAX_GENERATION_ATTEMPTS = 20;
const VIEW_BOUNDS = 8;

export type LinearFunctionReadGraphParams = { a: number; b: number; asks: "slope" | "intercept" };

function buildCandidate(rng: Rng): LinearFunctionReadGraphParams {
  let a = randInt(rng, -3, 3);
  if (a === 0) a = 2;
  const b = randInt(rng, -4, 4);
  const asks: LinearFunctionReadGraphParams["asks"] = rng() < 0.5 ? "slope" : "intercept";
  return { a, b, asks };
}

/**
 * The board's own viewBounds is ±8 on both axes, but a line is allowed to
 * exit that window further out — a steep line naturally runs off the top
 * and bottom corners, the same way any sufficiently steep line would on
 * paper, and that's not a readability problem. What actually needs to
 * stay legible is the specific pair of points `buildExplanationDa` walks
 * the student through: (0, b) for the y-intercept, and (1, a+b) for the
 * adjacent slope triangle — both always within [-7,7] given a∈[-3,3]\{0}
 * and b∈[-4,4] (max |a+b| = 3+4 = 7), so this is a genuine invariant, not
 * a probabilistic retry — confirmed by the property test that originally
 * caught the PREVIOUS, over-constrained version of this check
 * (validating the whole x∈[-4,4] range made a=±3 unsatisfiable for ANY
 * b, which 20 bounded retries can occasionally still fail to dodge).
 */
function validateParams(params: LinearFunctionReadGraphParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero");
  if (Math.abs(params.b) > VIEW_BOUNDS) issues.push("b (the y-intercept point) must stay within the board's own view bounds");
  if (Math.abs(params.a + params.b) > VIEW_BOUNDS) issues.push("the (1, a+b) reference point must stay within the board's own view bounds");
  return issues;
}

export const linearFunctionReadGraphFamily: ExerciseFamilyDefinition<LinearFunctionReadGraphParams, DecimalField> = {
  familyId: "linear-function.read-graph.v1",
  generatorVersion: "linear-function-read-graph-v1",
  supportedLessonCodes: ["HF-MAT-C-10-05"],
  requiredConcepts: ["aflaesning-af-a-og-b-paa-graf"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): LinearFunctionReadGraphParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.read-graph.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  noIndependentCheckNeeded: "the answer key is a direct echo of a or b — reading a coefficient straight off the graph has no derived value to independently re-check",

  buildPromptDa(params) {
    if (params.asks === "intercept") {
      return "På figuren ser du grafen for en lineær funktion f(x) = ax + b. Aflæs begyndelsesværdien b på grafen.";
    }
    return "På figuren ser du grafen for en lineær funktion f(x) = ax + b. Aflæs hældningskoefficienten a på grafen.";
  },

  buildAnswerKey(params): DecimalField {
    const expected = params.asks === "intercept" ? params.b : params.a;
    return { kind: "decimal", expected, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.asks === "intercept") {
      return `Begyndelsesværdien b er dér, hvor grafen skærer y-aksen — altså ved x = 0. Her rammer grafen y = ${params.b}, så b = ${params.b}.`;
    }
    return `Vælg to tydelige punkter på grafen, fx ved x = 0 (y = ${params.b}) og x = 1 (y = ${params.a + params.b}). Går du én enhed til højre, ændrer y sig med ${params.a} — det er hældningskoefficienten, så a = ${params.a}.`;
  },

  buildHintsDa(params) {
    if (params.asks === "intercept") {
      return ["Find det sted, hvor grafen skærer y-aksen (x = 0), og aflæs y-værdien der."];
    }
    return ["Vælg to punkter på grafen, der ligger præcist ved aksemærkerne. Gå én enhed til højre, og se, hvor meget y ændrer sig — det er a."];
  },
};
