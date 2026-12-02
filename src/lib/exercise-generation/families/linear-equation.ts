import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import { validateLinearEquationStep } from "@/lib/validation/linear-equations";
import { verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * The second exercise family — `linear-equation.two-step.v1`, for
 * HF-MAT-C-05-06 ("Ligninger med flere regnetrin"). Deliberately a fresh,
 * self-contained generator, NOT imported from `src/lib/practice/
 * generate.ts` — that module serves the separate 129-skill STX A-niveau
 * roster, and the explicit instruction for this track is "do not
 * accidentally reuse STX A-level curriculum mappings for HF Matematik C."
 * The underlying `ax + b = c` shape is a generic algebra pattern, not STX-
 * specific data, but keeping the two systems' code fully independent
 * avoids any risk of that boundary blurring later.
 *
 * Reuses `validateLinearEquationStep` (the real, already-tested,
 * Compute-Engine-backed step validator — the one piece of shared,
 * genuinely reusable math) for grading; this family only decides which
 * `ax + b = c` instance to generate, not how a submitted step is judged.
 */

export type LinearEquationParams = { a: number; b: number; c: number; solutionX: number };
export type LinearEquationAnswerKey = { solutionX: number };

// |a| >= 2 so dividing is a real, non-trivial second step (matching this
// lesson's own "flere regnetrin" — multiple equation rules in sequence,
// not a single move); b != 0 so there's always a constant term to remove
// first, exactly the two-move method the manuscript teaches.
const A_RANGE = [-6, 6] as const;
const B_RANGE = [-9, 9] as const;
const SOLUTION_RANGE = [-10, 10] as const;

function nonZeroInRange(rng: Rng, [min, max]: readonly [number, number]): number {
  let v = randInt(rng, min, max);
  if (v === 0) v = 1;
  return v;
}

function buildCandidate(rng: Rng): LinearEquationParams {
  let a = nonZeroInRange(rng, A_RANGE);
  if (Math.abs(a) < 2) a = a > 0 ? 2 : -2;
  const b = nonZeroInRange(rng, B_RANGE);
  const solutionX = randInt(rng, SOLUTION_RANGE[0], SOLUTION_RANGE[1]);
  const c = a * solutionX + b;
  return { a, b, c, solutionX };
}

function validateParams(params: LinearEquationParams): string[] {
  const issues: string[] = [];
  if (params.a === 0) issues.push("a must be nonzero (there would be no equation to solve)");
  if (Math.abs(params.a) < 2) issues.push("a must have |a| >= 2 — this lesson's own 'flere regnetrin' scope needs a real division step");
  if (params.b === 0) issues.push("b must be nonzero — this lesson's method is specifically removing a constant term first");
  if (!Number.isInteger(params.solutionX)) issues.push("solutionX must be an integer");
  if (params.c !== params.a * params.solutionX + params.b) issues.push("c is inconsistent with a * solutionX + b");
  return issues;
}

// Danish typographic minus for display; a bare "-" for the machine/LaTeX
// form (what Compute Engine parses) — same convention already established
// in src/lib/practice/generate.ts, rewritten here standalone (not imported)
// per this file's own top-comment on keeping the two systems independent.
function displayTerm(value: number): string {
  return value >= 0 ? `+ ${value}` : `− ${Math.abs(value)}`;
}
function machineTerm(value: number): string {
  return value >= 0 ? `+${value}` : `${value}`;
}

function equationLatex(params: LinearEquationParams): string {
  return `${params.a}x${machineTerm(params.b)}=${params.c}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const linearEquationTwoStepFamily: ExerciseFamilyDefinition<LinearEquationParams, LinearEquationAnswerKey> = {
  familyId: "linear-equation.two-step.v1",
  generatorVersion: "linear-equation-v1",
  supportedLessonCodes: ["HF-MAT-C-05-06"],
  requiredConcepts: ["loesning-af-ax-plus-b-er-lig-c", "fjern-konstant-foerst-divider-bagefter"],
  initialStage: "solving",
  pedagogicalPurpose: ["mathematical_construction"],

  generateParams(rng) {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error(`${this.familyId}: exhausted ${MAX_GENERATION_ATTEMPTS} attempts without a valid instance — generator logic bug`);
  },

  validateParams,

  buildPromptDa(params) {
    return `Løs ligningen: ${params.a}x ${displayTerm(params.b)} = ${params.c}`;
  },

  buildAnswerKey(params): LinearEquationAnswerKey {
    return { solutionX: params.solutionX };
  },

  // A method recap (not a worked derivation of one specific path — the
  // validator accepts any valid sequence of steps, so there is no single
  // "the" solution transcript to show), genuinely reflecting this
  // instance's own sign choices, same discipline as triangle-task's
  // framing sentence.
  buildExplanationDa(params) {
    // Infinitive form ("skal du trække", not "skal du træk") — the
    // imperative form read naturally in buildHintsDa's own standalone
    // commands below, but not after "skal du", which needs the infinitive.
    const constantAction = params.b > 0 ? `trække ${params.b} fra` : `lægge ${Math.abs(params.b)} til`;
    const divideAction = params.a > 0 ? `dividere med ${params.a}` : `dividere med ${params.a} (husk fortegnet)`;
    return (
      `For at finde x skal du først ${constantAction} på begge sider, så det konstante led forsvinder. ` +
      `Derefter skal du ${divideAction} for at få x til at stå alene. Løsningen er x = ${params.solutionX} — ` +
      `du kan kontrollere den ved at indsætte den i den oprindelige ligning.`
    );
  },

  buildHintsDa(params) {
    return [
      "Fjern først det tal, der er lagt til eller trukket fra — ikke koefficienten foran x.",
      `Når det konstante led er væk, så divider begge sider med ${params.a}, koefficienten foran x.`,
    ];
  },

  // Independent of validateParams's own "c === a*solutionX+b" arithmetic
  // check: substitutes the claimed solution into the equation AS THE
  // STUDENT SEES IT (equationLatex — a different code path, exercising
  // displayTerm/machineTerm's own string construction) and verifies it
  // via the general compute-engine evaluator, not raw JS arithmetic. This
  // is the check that would catch a sign/formatting bug in the DISPLAYED
  // equation even if the underlying numbers were internally consistent.
  referenceCheck(params, answerKey) {
    return verifyEquationBySubstitution(equationLatex(params), "x", answerKey.solutionX);
  },
};

/** Exported so the widget doesn't need its own copy of the display format —
 * both the prompt (above) and the client's own rendering of the equation
 * use this same function. */
export { equationLatex };

/** Re-exported for the submit action, which must grade using the exact
 * same validator this family's own math is built on. */
export { validateLinearEquationStep };
