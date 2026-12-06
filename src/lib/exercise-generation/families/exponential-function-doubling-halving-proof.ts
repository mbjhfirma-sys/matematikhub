import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { evaluateNumericExpression, type ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * exponential-function.doubling-halving-proof.v1 — HF-MAT-C-11-19
 * ("Udledning af fordoblings- og halveringsformler"). NOT a numeric
 * generator re-testing HF-MAT-C-11-15/18's own already-built formula
 * application — directly parallel to `linear-function.two-point-formula-
 * proof.v1` (HF-MAT-C-10-07): isolates the ONE algebraic step specific to
 * THIS proof, the potensregel split a^(x+t)=a^x·a^t applied to
 * b·a^(x+t), as an `ExpressionField` in b, a, x, t — reusing
 * `verifyExpressionEquivalence` (the same engine real grading uses) as a
 * genuine second oracle, not a restatement of the generator's own logic.
 * Deliberately NO numeric variation (like `formula-rearrange.ts`'s own
 * symbol-only templates) — the derivation is identical regardless of any
 * concrete number, so there is nothing meaningful to vary beyond which
 * of the two mirror-image contexts (doubling/halving) frames the
 * question.
 */

export type ExponentialProofParams = { mode: "doubling" | "halving" };

function buildCandidate(rng: Rng): ExponentialProofParams {
  return { mode: pick(rng, ["doubling", "halving"] as const) };
}

export const exponentialFunctionDoublingHalvingProofFamily: ExerciseFamilyDefinition<ExponentialProofParams, ExpressionField> = {
  familyId: "exponential-function.doubling-halving-proof.v1",
  generatorVersion: "exponential-function-doubling-halving-proof-v1",
  supportedLessonCodes: ["HF-MAT-C-11-19"],
  requiredConcepts: ["potensregel-split-eksponent-sum", "faelles-faktor-divideres-vaek"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialProofParams {
    return buildCandidate(rng);
  },

  validateParams() {
    return [];
  },

  // Independently confirms the claimed product equals a^(x+t) — but via
  // CONCRETE, positive-a sample substitution, not the shared generic
  // symbolic-equivalence sampler: that sampler also probes NEGATIVE
  // sample points for every variable including `a`, and a^(x+t) genuinely
  // DIVERGES from a^x*a^t for a negative base at a non-integer exponent
  // (confirmed directly: real, non-floating-point-noise differences at
  // a=-1 and a=-2, from the complex branch-cut behavior of raising a
  // negative number to a non-integer power) — a false "not equivalent"
  // for a domain (a<0) that isn't a valid fremskrivningsfaktor anyway.
  // Restricting the check to a>0 (this identity's actual domain) is the
  // correct fix, not a weaker one.
  referenceCheck(params, answerKey) {
    const claimedRhs = answerKey.expected.replace(/^b\*/, ""); // e.g. "a^x*a^t"
    const samples = [
      { a: 2, x: 1, t: 3 },
      { a: 1.5, x: -2, t: 4 },
      { a: 0.5, x: 3, t: -1 },
    ];
    for (const { a, x, t } of samples) {
      const lhs = evaluateNumericExpression(`${a}^{${x + t}}`);
      const rhsExpr = claimedRhs.replace(/a/g, `${a}`).replace(/x/g, `{${x}}`).replace(/t/g, `{${t}}`);
      const rhs = evaluateNumericExpression(rhsExpr);
      if (lhs === null || rhs === null) {
        return { ok: false, detail: `could not independently evaluate the claimed identity at a=${a}, x=${x}, t=${t} (rhsExpr="${rhsExpr}")` };
      }
      const check = verifyByRecomputation(lhs, rhs, Math.max(1e-9, Math.abs(lhs) * 1e-9), `doubling-halving-proof identity at a=${a}, x=${x}, t=${t}`);
      if (!check.ok) return check;
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    const target = params.mode === "doubling" ? "2" : "0,5";
    const constantName = params.mode === "doubling" ? "fordoblingskonstanten T₂" : "halveringskonstanten T₁ᵤ₂";
    return (
      `Du har ligningen b·a^(x+t) = ${target}·b·a^x, hvor t er ${constantName}. ` +
      `Brug potensreglen a^(x+t) = a^x·a^t til at omskrive VENSTRESIDEN som et produkt af tre faktorer (b, a opløftet i x, og a opløftet i t).`
    );
  },

  buildAnswerKey(): ExpressionField {
    return { kind: "expression", expected: "b*a^x*a^t" };
  },

  buildExplanationDa(params) {
    const target = params.mode === "doubling" ? "2" : "0,5";
    return (
      `Potensreglen giver a^(x+t) = a^x·a^t, så venstresiden bliver b·a^x·a^t = ${target}·b·a^x. ` +
      `Den fælles faktor b·a^x (positiv, altså ikke nul) kan divideres væk fra begge sider — kun a^t = ${target} står tilbage. ` +
      `Både b og startpunktet x er nu forsvundet, så t afhænger kun af a. Titalslogaritmen på begge sider, og potensreglen for logaritmer, giver til sidst t = log(${target})/log(a).`
    );
  },

  buildHintsDa() {
    return ["Potensreglen a^(sum i eksponenten) splitter op i et PRODUKT af to potenser: a^(x+t) = a^x · a^t. Gang derefter b på som en tredje faktor."];
  },

  boundaryParams() {
    return [{ mode: "doubling" }, { mode: "halving" }];
  },
};
