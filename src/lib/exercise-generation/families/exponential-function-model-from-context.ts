import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import { evaluateNumericExpression, type ExpressionField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * exponential-function.model-from-context.v1 — serves HF-MAT-C-11-01
 * ("Hvad er en eksponentiel funktion?"), HF-MAT-C-11-03
 * ("Begyndelsesværdien b"), HF-MAT-C-11-20 ("Opstilling af eksponentielle
 * modeller") and HF-MAT-C-11-21 ("Sammenligning af lineær og
 * eksponentiel vækst"). All four share one real, gradable capability —
 * given a text context with a start value and a constant percentage
 * change, identify b and a and construct f(x)=b·a^x — even though each
 * lesson's own broader emphasis differs (general shape, why b=f(0),
 * construction itself, comparison with a linear model). The
 * multiplicative analogue of `formula-model.from-text.v1`
 * (HF-MAT-C-06-06/10-01) — that family's own templates are strictly
 * ADDITIVE (start ± rate·x), a genuinely different answer shape, so this
 * needed its own family rather than a third template bolted onto an
 * additive-only one. `ExpressionField`, graded by the same symbolic-
 * equivalence engine every other expression family uses.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ExponentialModelFromContextParams = { template: "population" | "asset-loss"; startValue: number; percent: number };

function buildCandidate(rng: Rng): ExponentialModelFromContextParams {
  const template: ExponentialModelFromContextParams["template"] = rng() < 0.5 ? "population" : "asset-loss";
  const startValue = template === "population" ? randInt(rng, 5, 50) * 1000 : randInt(rng, 2, 30) * 1000;
  const percent = randInt(rng, 2, 20);
  return { template, startValue, percent };
}

function validateParams(params: ExponentialModelFromContextParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.startValue) || params.startValue <= 0) issues.push("startValue must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0 || params.percent >= 100) issues.push("percent must be an integer strictly between 0 and 100");
  return issues;
}

function forskriftExpression(params: ExponentialModelFromContextParams): string {
  const sign = params.template === "population" ? "+" : "-";
  return `${params.startValue}*(1${sign}${params.percent}/100)^x`;
}

function lineLabelDa(params: ExponentialModelFromContextParams): string {
  const factor = params.template === "population" ? 1 + params.percent / 100 : 1 - params.percent / 100;
  return `${params.startValue}·${factor.toFixed(2).replace(".", ",")}^x`;
}

export const exponentialFunctionModelFromContextFamily: ExerciseFamilyDefinition<ExponentialModelFromContextParams, ExpressionField> = {
  familyId: "exponential-function.model-from-context.v1",
  generatorVersion: "exponential-function-model-from-context-v1",
  supportedLessonCodes: ["HF-MAT-C-11-20", "HF-MAT-C-11-01", "HF-MAT-C-11-03", "HF-MAT-C-11-21"],
  requiredConcepts: ["identificer-b-og-a-fra-tekst", "fuld-eksponentiel-forskrift-fra-kontekst"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ExponentialModelFromContextParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("exponential-function.model-from-context.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Evaluates the claimed formula at x=0 (should equal the start value)
  // and x=1 (should equal the start value after one step of the stated
  // percentage change) — the same two-point independent check
  // `formula-model.from-text.v1`'s own referenceCheck already uses.
  // Substituting x with a `{}`-braced value, not a `(...)`-wrapped one —
  // the formula's exponent is `^x`, and the compute-engine LaTeX parser
  // rejects `^(...)` outright (regardless of sign), while `^{...}` is the
  // one group form it accepts after `^`.
  referenceCheck(params, answerKey) {
    const atZero = evaluateNumericExpression(answerKey.expected.replace(/x/g, "{0}"));
    if (atZero === null) return { ok: false, detail: "could not independently evaluate the claimed formula at x=0" };
    const zeroCheck = verifyByRecomputation(params.startValue, atZero, 1e-6, "exponential model-from-context at x=0");
    if (!zeroCheck.ok) return zeroCheck;
    const atOne = evaluateNumericExpression(answerKey.expected.replace(/x/g, "{1}"));
    if (atOne === null) return { ok: false, detail: "could not independently evaluate the claimed formula at x=1" };
    const expectedAtOne = params.template === "population" ? params.startValue * (1 + params.percent / 100) : params.startValue * (1 - params.percent / 100);
    return verifyByRecomputation(expectedAtOne, atOne, Math.max(1e-6, expectedAtOne * 1e-6), "exponential model-from-context at x=1");
  },

  buildPromptDa(params) {
    if (params.template === "population") {
      return `En by har ${params.startValue} indbyggere. Befolkningen vokser med ${params.percent} % om året. Opstil en eksponentiel model f(x) for indbyggertallet x år senere (brug bogstavet x for antal år).`;
    }
    return `En genstand er værd ${params.startValue} kr. og mister ${params.percent} % af sin værdi hvert år. Opstil en eksponentiel model f(x) for værdien x år efter nu (brug bogstavet x for antal år).`;
  },

  buildAnswerKey(params): ExpressionField {
    return { kind: "expression", expected: forskriftExpression(params) };
  },

  buildExplanationDa(params) {
    const factor = params.template === "population" ? 1 + params.percent / 100 : 1 - params.percent / 100;
    const subjectDa = params.template === "population" ? "indbyggertallet" : "værdien";
    return (
      `Begyndelsesværdien b er ${subjectDa} nu, ved x=0: b = ${params.startValue}. ` +
      `Fremskrivningsfaktoren er a = 1${params.template === "population" ? "+" : "−"}${params.percent}/100 = ${factor.toFixed(2).replace(".", ",")}. ` +
      `Modellen er f(x) = ${lineLabelDa(params)}.`
    );
  },

  buildHintsDa(params) {
    return [`Find begyndelsesværdien b (værdien ved x=0), og omregn den procentvise ${params.template === "population" ? "vækst" : "nedgang"} til fremskrivningsfaktoren a = 1${params.template === "population" ? "+" : "−"}r.`];
  },

  // A plausible specific slip: building a LINEAR model (b+rate·x) instead
  // of an exponential one (b·a^x) — confusing this lesson's own
  // multiplicative construction with the additive one `formula-model.
  // from-text.v1` teaches. Checked by symbolic non-equivalence rather
  // than a string match, since a student could phrase either form many
  // ways.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (typeof studentValue !== "string" || !studentValue.trim()) return undefined;
    const linearRate = params.template === "population" ? (params.startValue * params.percent) / 100 : -(params.startValue * params.percent) / 100;
    const linearGuess = `${params.startValue}+${linearRate}*x`;
    const matchesLinear = evaluateNumericExpression(studentValue.replace(/x/g, "{1}")) === evaluateNumericExpression(linearGuess.replace(/x/g, "{1}"));
    const matchesCorrect = evaluateNumericExpression(studentValue.replace(/x/g, "{1}")) === evaluateNumericExpression(forskriftExpression(params).replace(/x/g, "{1}"));
    if (!matchesCorrect && matchesLinear) {
      return `Det ligner, du har opstillet en LINEÆR model (lagt et fast beløb til/fra hvert år) i stedet for en EKSPONENTIEL model. Her er ændringen en fast PROCENT, så du skal GANGE med fremskrivningsfaktoren a, ikke lægge et fast tal til: f(x) = b·a^x.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "population", startValue: 25000, percent: 3 },
      { template: "asset-loss", startValue: 6000, percent: 12 },
    ];
  },
};
