import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField, UnorderedSetField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * power-equations.isolate-root.v1 — HF-MAT-C-03-06 ("Potensligninger").
 * Generates `coefficient·x^order + constant = rhs`, built so isolating
 * the power always divides evenly — this lesson's own FIRST expected
 * ability ("isolere en potens i en ligning") is part of the task, not
 * skipped by handing the student an already-isolated x^order=k.
 *
 * order=2 always has TWO real solutions (±root), matching the
 * manuscript's own explicit point that x²=k (k>0) has two solutions —
 * so the answer key is an `UnorderedSetField` of two `DecimalField`s
 * (the existing generic `gradeAnswerField`/`submitGeneratedSingleAnswer`
 * path already supports this exactly, via a 2-element array submission —
 * no new answer-key kind or action code needed). order=3 always has
 * exactly one real solution, so its answer key is a plain `DecimalField`.
 * `GeneratedPowerEquationExercise` reads `params.order` to decide whether
 * to render one or two numeric inputs.
 */

export type PowerEquationParams = { order: 2 | 3; coefficient: number; constant: number; root: number };

function buildCandidate(rng: Rng): PowerEquationParams {
  const order = pick(rng, [2, 3] as const);
  const coefficient = randInt(rng, 1, 3);
  const constant = randInt(rng, -10, 10);
  const root = order === 2 ? randInt(rng, 2, 8) : pick(rng, [randInt(rng, 2, 6), -randInt(rng, 2, 6)]);
  return { order, coefficient, constant, root };
}

function k(params: PowerEquationParams): number {
  return Math.pow(params.root, params.order);
}

function rhs(params: PowerEquationParams): number {
  return params.coefficient * k(params) + params.constant;
}

function validateParams(params: PowerEquationParams): string[] {
  const issues: string[] = [];
  if (params.order === 2 && params.root < 2) issues.push("order 2 requires a root with magnitude at least 2");
  if (Math.abs(params.root) < 2) issues.push("root magnitude must be at least 2");
  if (Math.abs(k(params)) > 1000) issues.push("x^order would be too large for a reasonable exercise");
  return issues;
}

function formatSigned(n: number): string {
  return n < 0 ? `(${n})` : `${n}`;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const powerEquationsIsolateRootFamily: ExerciseFamilyDefinition<PowerEquationParams, DecimalField | UnorderedSetField> = {
  familyId: "power-equations.isolate-root.v1",
  generatorVersion: "power-equations-v1",
  supportedLessonCodes: ["HF-MAT-C-03-06"],
  requiredConcepts: ["isolere-potens", "antal-reelle-loesninger"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): PowerEquationParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("power-equations.isolate-root.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // Equation-as-displayed back-substitution (independent of `k`/`rhs`'s
  // own derivation): both claimed roots must actually satisfy
  // coefficient·x^order + constant = rhs.
  referenceCheck(params) {
    const equation = `${params.coefficient}*x^{${params.order}}+(${params.constant})=${rhs(params)}`;
    const first = verifyEquationBySubstitution(equation, "x", params.root);
    if (!first.ok) return first;
    if (params.order === 2) return verifyEquationBySubstitution(equation, "x", -params.root);
    return { ok: true };
  },

  buildPromptDa(params) {
    const coefficientText = params.coefficient === 1 ? "x" : `${params.coefficient}x`;
    const constantText = params.constant === 0 ? "" : params.constant > 0 ? ` + ${params.constant}` : ` − ${Math.abs(params.constant)}`;
    return `Løs ligningen: ${coefficientText}^${params.order}${constantText} = ${rhs(params)}`;
  },

  buildAnswerKey(params): DecimalField | UnorderedSetField {
    if (params.order === 3) {
      return { kind: "decimal", expected: params.root, decimalPlaces: 0, absoluteTolerance: 0 };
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
    const isolated = k(params);
    const isolateStep = `${params.coefficient === 1 ? "x" : `${params.coefficient}x`}^${params.order} = ${rhs(params)} → x^${params.order} = ${isolated}`;
    if (params.order === 3) {
      return `Isoler potensen: ${isolateStep}. Tag kubikroden på begge sider: x = ³√${isolated} = ${params.root}. Der er kun én reel løsning, fordi roden har ulige orden.`;
    }
    return `Isoler potensen: ${isolateStep}. Tag kvadratroden på begge sider: x = ±√${isolated} = ±${params.root}, altså x = ${params.root} eller x = ${formatSigned(-params.root)}. Der er to reelle løsninger, fordi roden har lige orden.`;
  },

  buildHintsDa(params) {
    if (params.order === 3) return ["Isoler først x³ alene på den ene side, og tag derefter kubikroden på begge sider."];
    return ["Isoler først x² alene på den ene side. Når du tager kvadratroden, må du ikke glemme den negative løsning."];
  },
};
