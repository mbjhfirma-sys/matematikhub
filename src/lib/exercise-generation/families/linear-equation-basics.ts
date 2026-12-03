import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * Two HF-MAT-C-05 families sharing this file:
 * linear-equation.identify-solution.v1 (05-01, "Hvad er en ligning?")
 * and linear-equation.recognize-form.v1 (05-02, "Hvad er en
 * førstegradsligning?"). Chapter 05's remaining lessons (recall: only
 * HF-MAT-C-05-06 had a registered family before this pass — the directive's
 * own explicit "has been postponed across several implementation rounds").
 *
 * Named exactly to match what each lesson's own `lesson-contexts/*.ts`
 * file already declared as its `compatibleFamilyIds` entry (written in
 * an earlier pass, before either family existed) — caught by this
 * file's own DB-level verify script, which found both lessons reporting
 * "not_approved" even after a real approval, because `pickApprovedFamily`
 * never found a family whose own id matched what the context expected.
 */

// ---------------------------------------------------------------------------
// linear-equation.identify-solution.v1 — HF-MAT-C-05-01: x + a = b (or x - a = b)
// ---------------------------------------------------------------------------

/**
 * "COMPLETE EDUCATIONAL REVIEWS AND RESUME PRODUCT DEVELOPMENT" directive,
 * Priority 1 review finding (corrected, not just flagged): this lesson's
 * own learning objective is explicitly "afprøve om et foreslået tal er en
 * løsning ved indsættelse" (test whether a PROPOSED number is a solution,
 * by substitution) — the manuscript's own worked examples are literally
 * "x=2 gives 5≠7 (not a solution), x=4 gives 7=7 (a solution)". The
 * PREVIOUS version of this family instead asked the student to solve for
 * x algebraically using the "opposite operation" method — a task
 * structurally identical to linear-equation.one-step-additive.v1
 * (HF-MAT-C-05-04), and one that forward-references a method this
 * specific lesson (05-01) has not taught yet. Now the student is shown
 * three candidate values and must determine which one actually satisfies
 * the equation by substitution — the real skill this lesson teaches —
 * while still answering with a single typed number, so no new input
 * widget is needed (categorical/multiple-choice UI is out of scope for
 * this pass; see the Visualization Studio priority).
 */
export type IdentifySolutionParams = { a: number; sign: 1 | -1; b: number; candidates: [number, number, number] };

function buildIdentifySolutionCandidate(rng: Rng): IdentifySolutionParams {
  const sign = pick(rng, [1, -1] as const);
  const a = randInt(rng, 2, 12);
  // x solution can legitimately be negative, per the manuscript's own
  // explicit "en løsning må godt være negativ" — b drawn freely, not
  // constrained to keep x positive.
  const b = randInt(rng, -10, 20);
  const solution = b - sign * a;
  const offsetChoices = [-3, -2, -1, 1, 2, 3] as const;
  const offset1 = pick(rng, offsetChoices);
  let offset2 = pick(rng, offsetChoices);
  while (offset2 === offset1) offset2 = pick(rng, offsetChoices);
  const wrongCandidates = [solution + offset1, solution + offset2];
  // The true solution can land in any of the three listed slots —
  // otherwise it would always appear in the same position and the
  // exercise would reward "always pick slot N" instead of actually
  // testing each candidate by substitution.
  const solutionSlot = randInt(rng, 0, 2);
  const candidates = [0, 1, 2].map((slot) => (slot === solutionSlot ? solution : wrongCandidates.shift()!)) as [number, number, number];
  return { a, sign, b, candidates };
}

function validateIdentifySolutionParams(params: IdentifySolutionParams): string[] {
  const issues: string[] = [];
  if (params.a <= 0) issues.push("a must be positive");
  const solution = identifySolutionValue(params);
  if (params.candidates.filter((c) => c === solution).length !== 1) issues.push("exactly one listed candidate must equal the true solution");
  if (new Set(params.candidates).size !== 3) issues.push("the three listed candidates must be distinct");
  return issues;
}

function identifySolutionValue(params: IdentifySolutionParams): number {
  return params.b - params.sign * params.a;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const linearEquationIdentifySolutionFamily: ExerciseFamilyDefinition<IdentifySolutionParams, DecimalField> = {
  familyId: "linear-equation.identify-solution.v1",
  generatorVersion: "linear-equation-basics-v2",
  supportedLessonCodes: ["HF-MAT-C-05-01"],
  requiredConcepts: ["ligning-vs-udtryk", "venstre-og-hoejre-side", "loesning-ved-balance"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IdentifySolutionParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildIdentifySolutionCandidate(rng);
      if (validateIdentifySolutionParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.identify-solution.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateIdentifySolutionParams,

  // Stronger than a single-value substitution check (the task itself is
  // now ABOUT substitution): confirm the declared solution really
  // satisfies the equation, AND confirm neither listed wrong candidate
  // accidentally also satisfies it — a real second oracle for the
  // family's actual pedagogical claim ("exactly one of these works").
  referenceCheck(params, answerKey) {
    const equation = `x+(${params.sign * params.a})=${params.b}`;
    const solutionCheck = verifyEquationBySubstitution(equation, "x", answerKey.expected);
    if (!solutionCheck.ok) return solutionCheck;
    for (const candidate of params.candidates) {
      if (candidate === answerKey.expected) continue;
      const wrongCheck = verifyEquationBySubstitution(equation, "x", candidate);
      if (wrongCheck.ok) {
        return { ok: false, detail: `listed wrong candidate ${candidate} unexpectedly also satisfies the equation — it is not actually wrong` };
      }
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    const op = params.sign === 1 ? "+" : "−";
    const [c1, c2, c3] = params.candidates;
    return `Ligningen x ${op} ${params.a} = ${params.b} har tre forslag til løsning: x = ${c1}, x = ${c2} og x = ${c3}. Hvilken af de tre værdier er den rigtige løsning?`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: identifySolutionValue(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    const op = params.sign === 1 ? "+" : "−";
    const x = identifySolutionValue(params);
    const checks = params.candidates
      .map((c) => `x = ${c}: ${c} ${op} ${params.a} = ${c + (params.sign === 1 ? params.a : -params.a)}${c === x ? " ✓ (passer med højresiden)" : " (passer ikke med højresiden)"}`)
      .join(". ");
    return `Vi afprøver hvert forslag ved at indsætte det i ligningen og se, om venstresiden bliver lig med ${params.b}. ${checks}. Derfor er x = ${x} den rigtige løsning.`;
  },

  buildHintsDa() {
    return ["Indsæt hvert af de tre forslag i ligningen, og beregn venstresiden. Den rigtige løsning er den, der giver samme resultat som højresiden."];
  },
};

// ---------------------------------------------------------------------------
// linear-equation.identify-coefficients.v1 — HF-MAT-C-05-02: identify a/b/c
// in the standard form ax + b = c, scoped to an equation ALREADY in that
// form (collecting x-on-both-sides into standard form is 05-07's own job,
// documented scope limit — not duplicated here).
// ---------------------------------------------------------------------------

export type IdentifyCoefficientsParams = { a: number; b: number; c: number; question: "a" | "b" | "c" };

function buildIdentifyCoefficientsCandidate(rng: Rng): IdentifyCoefficientsParams {
  const a = pick(rng, [-6, -5, -4, -3, -2, 2, 3, 4, 5, 6]);
  const b = pick(rng, [-9, -7, -5, -3, -1, 1, 3, 5, 7, 9]);
  const x = randInt(rng, -8, 8);
  const c = a * x + b;
  const question = pick(rng, ["a", "b", "c"] as const);
  return { a, b, c, question };
}

function validateIdentifyCoefficientsParams(params: IdentifyCoefficientsParams): string[] {
  return params.a === 0 ? ["a must not be 0 — that is the entire point of the standard form"] : [];
}

function formatSignedTerm(n: number): string {
  return n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`;
}

const questionTextDa: Record<IdentifyCoefficientsParams["question"], string> = {
  a: "Hvad er koefficienten a (tallet, x er ganget med)?",
  b: "Hvad er det konstante led b på venstre side?",
  c: "Hvad står der på højre side (c)?",
};

export const linearEquationRecognizeFormFamily: ExerciseFamilyDefinition<IdentifyCoefficientsParams, DecimalField> = {
  familyId: "linear-equation.recognize-form.v1",
  generatorVersion: "linear-equation-basics-v1",
  supportedLessonCodes: ["HF-MAT-C-05-02"],
  requiredConcepts: ["foerstegradsligningens-standardform", "koefficient-forskellig-fra-nul"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IdentifyCoefficientsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildIdentifyCoefficientsCandidate(rng);
      if (validateIdentifyCoefficientsParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.recognize-form.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateIdentifyCoefficientsParams,

  noIndependentCheckNeeded: "the answer key is a direct echo of params[question] (a/b/c already in standard form) — reading off a coefficient has no derived value to independently re-check",

  buildPromptDa(params) {
    return `Ligningen ${params.a}x ${formatSignedTerm(params.b)} = ${params.c} har standardformen ax + b = c. ${questionTextDa[params.question]}`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params[params.question], decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    return `I ax + b = c svarer ${params.a}x ${formatSignedTerm(params.b)} = ${params.c} til a = ${params.a}, b = ${params.b}, c = ${params.c}.`;
  },

  buildHintsDa() {
    return ["Sammenlign ligningen led for led med den generelle form ax + b = c — a står ved x, b er det konstante led på samme side, c er tallet på den anden side."];
  },
};
