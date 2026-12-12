import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField, UnorderedSetField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyEquationBySubstitution } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * linear-equation.cas-workflow.v1 — HF-MAT-C-05-12 ("Ligningsløsning med
 * CAS"). This lesson's own point is not solving by hand but reading and
 * interpreting WHAT a CAS's Solve() command returns — including the
 * manuscript's own explicit warning that a power equation can return more
 * than one solution and the student must read the whole result, not just
 * the first number. Two templates, matching the manuscript's own two
 * worked examples exactly in shape: "linear" (3x+7=22 -> one solution)
 * and "quadratic" (x²=16 -> two solutions). Reuses the identical answer-
 * key-shape trick `power-equations.isolate-root.v1` already established
 * (`DecimalField` for one solution, `UnorderedSetField` of two for the
 * two-solution case) — no new answer-key kind needed, and the "quadratic"
 * template's own widget is the already-existing
 * `GeneratedPowerEquationExercise`-style two-input shape, rebuilt here as
 * `GeneratedCasWorkflowExercise` only because its discriminant field is
 * named `template`, not `order`.
 */

export type LinearTemplate = { template: "linear"; a: number; b: number; c: number; solutionX: number };
export type QuadraticTemplate = { template: "quadratic"; c: number; root: number };
export type CasWorkflowParams = LinearTemplate | QuadraticTemplate;

const A_RANGE = [-6, 6] as const;
const B_RANGE = [-9, 9] as const;
const SOLUTION_RANGE = [-10, 10] as const;

function nonZeroInRange(rng: Rng, [min, max]: readonly [number, number]): number {
  let v = randInt(rng, min, max);
  if (v === 0) v = 1;
  return v;
}

function buildLinearCandidate(rng: Rng): LinearTemplate {
  const a = nonZeroInRange(rng, A_RANGE);
  const b = nonZeroInRange(rng, B_RANGE);
  const solutionX = randInt(rng, SOLUTION_RANGE[0], SOLUTION_RANGE[1]);
  return { template: "linear", a, b, c: a * solutionX + b, solutionX };
}

function buildQuadraticCandidate(rng: Rng): QuadraticTemplate {
  const root = randInt(rng, 2, 10);
  return { template: "quadratic", c: root * root, root };
}

function buildCandidate(rng: Rng): CasWorkflowParams {
  return pick(rng, ["linear", "quadratic"] as const) === "linear" ? buildLinearCandidate(rng) : buildQuadraticCandidate(rng);
}

function validateParams(params: CasWorkflowParams): string[] {
  const issues: string[] = [];
  if (params.template === "linear") {
    if (params.a === 0) issues.push("a must be nonzero");
    if (params.c !== params.a * params.solutionX + params.b) issues.push("c is inconsistent with a * solutionX + b");
  } else {
    if (params.root < 2) issues.push("root must be at least 2 — otherwise the two solutions collapse or are trivial");
    if (params.c !== params.root * params.root) issues.push("c is inconsistent with root * root");
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

function machineTerm(value: number): string {
  return value >= 0 ? `+${value}` : `${value}`;
}
function displayTerm(value: number): string {
  return value >= 0 ? `+ ${value}` : `− ${Math.abs(value)}`;
}
/** Parenthesized when negative — "6·(−10)", never the ambiguous-looking
 * "6·−10" — matching ordinary Danish substitution-check notation. */
function displayFactor(value: number): string {
  return value >= 0 ? formatNumberDa(value) : `(${formatNumberDa(value)})`;
}

export const linearEquationCasWorkflowFamily: ExerciseFamilyDefinition<CasWorkflowParams, DecimalField | UnorderedSetField> = {
  familyId: "linear-equation.cas-workflow.v1",
  generatorVersion: "linear-equation-cas-workflow-v1",
  supportedLessonCodes: ["HF-MAT-C-05-12"],
  requiredConcepts: ["solve-kommando-angiver-ligning-og-ubekendt", "laes-alle-returnerede-loesninger"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): CasWorkflowParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.cas-workflow.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params) {
    if (params.template === "linear") {
      const equation = `${params.a}*x${machineTerm(params.b)}=${params.c}`;
      return verifyEquationBySubstitution(equation, "x", params.solutionX);
    }
    const equation = `x^{2}=${params.c}`;
    const positive = verifyEquationBySubstitution(equation, "x", params.root);
    if (!positive.ok) return positive;
    return verifyEquationBySubstitution(equation, "x", -params.root);
  },

  buildPromptDa(params) {
    if (params.template === "linear") {
      return `Løs ligningen ${formatNumberDa(params.a)}x ${displayTerm(params.b)} = ${formatNumberDa(params.c)} med et CAS-værktøjs Solve-kommando: Solve(${params.a}x${machineTerm(params.b)}=${params.c}, x). Angiv løsningen for x.`;
    }
    return `Løs ligningen x² = ${params.c} med et CAS-værktøjs Solve-kommando: Solve(x^2=${params.c}, x). CAS-værktøjet returnerer to løsninger — angiv begge.`;
  },

  buildAnswerKey(params): DecimalField | UnorderedSetField {
    if (params.template === "linear") {
      return { kind: "decimal", expected: params.solutionX, decimalPlaces: 0, absoluteTolerance: 0 };
    }
    return {
      kind: "unordered_set",
      expected: [
        { kind: "decimal", expected: params.root, decimalPlaces: 0, absoluteTolerance: 0 },
        { kind: "decimal", expected: -params.root, decimalPlaces: 0, absoluteTolerance: 0 },
      ],
    };
  },

  buildExplanationDa(params) {
    if (params.template === "linear") {
      return `Solve(${params.a}x${machineTerm(params.b)}=${params.c}, x) giver x = ${formatNumberDa(params.solutionX)}. Dokumenteret: ligningen var ${formatNumberDa(params.a)}x ${displayTerm(params.b)} = ${formatNumberDa(params.c)}, løst med CAS for x, og løsningen er x = ${formatNumberDa(params.solutionX)} (kontrol: ${formatNumberDa(params.a)}·${displayFactor(params.solutionX)} ${displayTerm(params.b)} = ${formatNumberDa(params.c)}).`;
    }
    return `Solve(x^2=${params.c}, x) giver TO løsninger: x = ${formatNumberDa(params.root)} og x = ${formatNumberDa(-params.root)}, fordi både ${formatNumberDa(params.root)}² og (${formatNumberDa(-params.root)})² giver ${formatNumberDa(params.c)}. Et CAS-værktøj kender ikke en eventuel fysisk sammenhæng (fx at en længde skal være positiv) — det må man selv vurdere ud fra opgaven.`;
  },

  buildHintsDa(params) {
    if (params.template === "linear") return ["Angiv ligningen og den ubekendte (x) i Solve-kommandoen, og aflæs resultatet."];
    return ["En potensligning som x²=k kan have to løsninger — glem ikke den negative."];
  },

  boundaryParams() {
    return [
      { template: "linear", a: 3, b: 7, c: 22, solutionX: 5 }, // manuscript's own worked example
      { template: "quadratic", c: 16, root: 4 }, // manuscript's own worked example
    ];
  },
};
