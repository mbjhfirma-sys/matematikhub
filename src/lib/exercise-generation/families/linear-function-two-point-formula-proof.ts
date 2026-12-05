import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyExpressionEquivalence } from "../quality/reference-checks";

/**
 * linear-function.two-point-formula-proof.v1 — HF-MAT-C-10-07 ("Bevis for
 * topunktsformlen"). NOT a numeric generator re-testing HF-MAT-C-10-06's
 * own already-built skill (computing a's final value) — this targets the
 * one algebraic manipulation that is specific to the PROOF itself:
 * subtracting the two points' equations (y1=a·x1+b, y2=a·x2+b) and
 * recognizing what is left once b cancels, BEFORE dividing. The answer is
 * an expression in the single symbol "a" (an `ExpressionField`, graded by
 * the same symbolic-equivalence engine every other expression family
 * uses) — x1/x2/y1/y2 are concrete generated numbers (so the prompt shows
 * a real, believable instance, exactly like the manuscript's own
 * "concrete example first" P1=(2,7), P2=(5,19)), but a stays symbolic
 * throughout, since the proof's whole point is that this step works
 * BEFORE a's value is known.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type TwoPointFormulaProofParams = { a: number; b: number; x1: number; y1: number; x2: number; y2: number };

function buildCandidate(rng: Rng): TwoPointFormulaProofParams {
  let a = randInt(rng, -5, 5);
  if (a === 0) a = 4;
  const b = randInt(rng, -8, 8);
  const x1 = randInt(rng, -4, 3);
  const dx = randInt(rng, 1, 4);
  const x2 = x1 + dx;
  const y1 = a * x1 + b;
  const y2 = a * x2 + b;
  return { a, b, x1, y1, x2, y2 };
}

function validateParams(params: TwoPointFormulaProofParams): string[] {
  const issues: string[] = [];
  if (params.x1 >= params.x2) issues.push("x1 must be strictly less than x2 — the proof's own x1≠x2 precondition, directionally fixed for a readable prompt");
  if (params.y1 !== params.a * params.x1 + params.b || params.y2 !== params.a * params.x2 + params.b) issues.push("both points must actually lie on f(x)=ax+b");
  if (Math.abs(params.y1) > 40 || Math.abs(params.y2) > 40) issues.push("coordinates kept small for a readable prompt");
  return issues;
}

function factorExpression(coefficient: number): string {
  return coefficient === 1 ? "a" : `${coefficient}*a`;
}

export const linearFunctionTwoPointFormulaProofFamily: ExerciseFamilyDefinition<TwoPointFormulaProofParams, ExpressionField> = {
  familyId: "linear-function.two-point-formula-proof.v1",
  generatorVersion: "linear-function-two-point-formula-proof-v1",
  supportedLessonCodes: ["HF-MAT-C-10-07"],
  requiredConcepts: ["b-forsvinder-ved-subtraktion", "saet-a-udenfor-parentes"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): TwoPointFormulaProofParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-function.two-point-formula-proof.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Independently re-derives "x2·a − x1·a" (the direct, unsimplified
  // subtraction) and checks it is symbolically equivalent to the claimed,
  // already-factored answer — the same compute-engine equivalence engine
  // every expression-kind family already relies on, applied to a pure
  // single-variable (a) polynomial identity this time.
  referenceCheck(params, answerKey) {
    const direct = `${params.x2}*a-(${params.x1}*a)`;
    return verifyExpressionEquivalence(direct, answerKey.expected);
  },

  buildPromptDa(params) {
    return (
      `To punkter (x₁,y₁) = (${params.x1}, ${params.y1}) og (x₂,y₂) = (${params.x2}, ${params.y2}) ligger på grafen for den samme lineære funktion f(x) = ax+b. ` +
      `Det giver to ligninger: ${params.y1} = ${params.x1}·a + b og ${params.y2} = ${params.x2}·a + b. Trækker man den FØRSTE ligning fra den ANDEN, forsvinder b (fordi b−b=0). ` +
      `Hvad står der tilbage på højresiden, udtrykt ved a?`
    );
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: factorExpression(params.x2 - params.x1) };
  },

  buildExplanationDa(params) {
    const coefficient = params.x2 - params.x1;
    // Confirmed readability defect: a negative x1 showed as e.g.
    // "0·a − -4·a" — the "−" subtraction operator directly touching x1's
    // own bare "-4" reads as two sign characters in a row. Parenthesizing
    // a negative x1 avoids it (same convention used throughout this
    // family group, e.g. linear-function-slope.ts).
    const x1Display = params.x1 < 0 ? `(${params.x1})` : `${params.x1}`;
    return (
      `${params.y2} − ${params.y1} = (${params.x2}·a+b) − (${params.x1}·a+b) = ${params.x2}·a − ${x1Display}·a = ${factorExpression(coefficient)} (b−b forsvinder, og a sættes uden for en parentes). ` +
      `Generelt giver dette topunktsformlen: a = (y₂−y₁)/(x₂−x₁) = ${params.y2 - params.y1}/${coefficient} = ${params.a}. ` +
      `Divisionen er kun gyldig, fordi x₁≠x₂ er forudsat — var x₁=x₂, ville man dividere med 0.`
    );
  },

  buildHintsDa() {
    return ["Begge ligninger har samme a og b. Træk dem fra hinanden: b forsvinder (b−b=0), og a kan sættes uden for en parentes på højresiden: x₂·a − x₁·a = (x₂−x₁)·a."];
  },

  // A plausible specific slip: answering with the bare coefficient
  // (x2-x1) alone, dropping the "·a" — treating the proof's own
  // intermediate step as if it were already the final numeric a.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (typeof studentValue !== "string") return undefined;
    const coefficient = params.x2 - params.x1;
    if (studentValue.trim().replace(/\s+/g, "") === String(coefficient)) {
      return `Du har kun skrevet koefficienten (${coefficient}) — men resultatet af at trække ligningerne fra hinanden er stadig et udtryk MED a, altså ${factorExpression(coefficient)}, ikke bare tallet ${coefficient} alene. Division med (x₂−x₁) kommer i et senere trin.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { a: 4, b: 0, x1: 2, y1: 8, x2: 3, y2: 12 },
      { a: -2, b: 5, x1: -1, y1: 7, x2: 2, y2: 1 },
    ];
  },
};
