import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyEquationBySubstitution } from "../quality/reference-checks";

/**
 * Three HF-MAT-C-05 families sharing this file — linear-equation.
 * both-sides.v1 (05-07), .parentheses.v1 (05-08), .fractions.v1 (05-09) —
 * each a genuinely distinct equation SHAPE (not just different numbers
 * in the same shape), matching each lesson's own manuscript example
 * almost exactly. All three reduce to a clean integer x by construction
 * (bounded/closed-form generation, same discipline as every other
 * family this project builds), never a general symbolic solver.
 */

const MAX_GENERATION_ATTEMPTS = 20;

// ---------------------------------------------------------------------------
// linear-equation.both-sides.v1 — HF-MAT-C-05-07: ax + b = cx + d, a != c
// ---------------------------------------------------------------------------

export type BothSidesParams = { a: number; b: number; c: number; d: number };

function buildBothSidesCandidate(rng: Rng): BothSidesParams {
  const a = randInt(rng, 2, 8);
  const c = randInt(rng, 1, 7);
  const x = randInt(rng, -8, 8);
  const b = randInt(rng, -12, 12);
  // d is DERIVED so the equation is exactly true at this x — the only
  // way to guarantee a clean integer solution without a general solver.
  const d = a * x + b - c * x;
  return { a, b, c, d };
}

function validateBothSidesParams(params: BothSidesParams): string[] {
  return params.a === params.c ? ["a must differ from c, otherwise the x-terms cancel entirely"] : [];
}

function bothSidesSolution(params: BothSidesParams): number {
  return (params.d - params.b) / (params.a - params.c);
}

function formatSignedTerm(n: number): string {
  return n < 0 ? `− ${Math.abs(n)}` : `+ ${n}`;
}

export const linearEquationBothSidesFamily: ExerciseFamilyDefinition<BothSidesParams, DecimalField> = {
  familyId: "linear-equation.both-sides.v1",
  generatorVersion: "linear-equation-advanced-v1",
  supportedLessonCodes: ["HF-MAT-C-05-07"],
  requiredConcepts: ["samle-x-led-paa-en-side", "samle-konstante-led-paa-den-anden"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): BothSidesParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildBothSidesCandidate(rng);
      if (validateBothSidesParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.both-sides.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateBothSidesParams,

  referenceCheck(params, answerKey) {
    const equation = `${params.a}*x+(${params.b})=${params.c}*x+(${params.d})`;
    return verifyEquationBySubstitution(equation, "x", answerKey.expected);
  },

  buildPromptDa(params) {
    return `Løs ligningen: ${params.a}x ${formatSignedTerm(params.b)} = ${params.c}x ${formatSignedTerm(params.d)}`;
  },

  buildExplanationDa(params) {
    const x = bothSidesSolution(params);
    const combinedA = params.a - params.c;
    const combinedD = params.d - params.b;
    const lhsCheck = params.a * x + params.b;
    const rhsCheck = params.c * x + params.d;
    return (
      `Vi trækker ${params.c}x fra på begge sider for at samle x-leddene til venstre: ${combinedA}x ${formatSignedTerm(params.b)} = ${params.d}. ` +
      `Derefter samler vi de konstante led: ${combinedA}x = ${combinedD}. Til sidst dividerer vi med ${combinedA}: x = ${x}. ` +
      `Kontrol: ${params.a}·${x} ${formatSignedTerm(params.b)} = ${lhsCheck}, og ${params.c}·${x} ${formatSignedTerm(params.d)} = ${rhsCheck}.`
    );
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: bothSidesSolution(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildHintsDa(params) {
    return [`Saml x-leddene på én side ved at trække ${Math.min(params.a, params.c)}x fra på begge sider, og saml derefter de konstante led på den anden side.`];
  },
};

// ---------------------------------------------------------------------------
// linear-equation.parentheses.v1 — HF-MAT-C-05-08: k(x + m) = cx + d
// ---------------------------------------------------------------------------

export type ParenthesesParams = { k: number; m: number; c: number; d: number };

function buildParenthesesCandidate(rng: Rng): ParenthesesParams {
  const k = pick(rng, [-4, -3, -2, 2, 3, 4]);
  const m = randInt(rng, -8, 8);
  const c = randInt(rng, 1, 6);
  const x = randInt(rng, -8, 8);
  // d derived so k(x+m) = cx + d holds exactly at this x.
  const d = k * (x + m) - c * x;
  return { k, m, c, d };
}

function validateParenthesesParams(params: ParenthesesParams): string[] {
  return params.k === params.c ? ["k must differ from c, otherwise the x-terms cancel entirely after expanding"] : [];
}

function parenthesesSolution(params: ParenthesesParams): number {
  return (params.d - params.k * params.m) / (params.k - params.c);
}

export const linearEquationParenthesesFamily: ExerciseFamilyDefinition<ParenthesesParams, DecimalField> = {
  familyId: "linear-equation.parentheses.v1",
  generatorVersion: "linear-equation-advanced-v1",
  supportedLessonCodes: ["HF-MAT-C-05-08"],
  requiredConcepts: ["gange-ind-i-parentes-foerst", "derefter-ligningsregler"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ParenthesesParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildParenthesesCandidate(rng);
      if (validateParenthesesParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.parentheses.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateParenthesesParams,

  referenceCheck(params, answerKey) {
    const equation = `${params.k}*(x+(${params.m}))=${params.c}*x+(${params.d})`;
    return verifyEquationBySubstitution(equation, "x", answerKey.expected);
  },

  buildPromptDa(params) {
    return `Løs ligningen: ${params.k}(x ${formatSignedTerm(params.m)}) = ${params.c}x ${formatSignedTerm(params.d)}`;
  },

  buildExplanationDa(params) {
    const expandedConst = params.k * params.m;
    const x = parenthesesSolution(params);
    return (
      `Først ganger vi ${params.k} ind i parentesen: ${params.k}x ${formatSignedTerm(expandedConst)} = ${params.c}x ${formatSignedTerm(params.d)}. ` +
      `Nu bruger vi de almindelige ligningsregler til at samle x-leddene og de konstante led, og vi ender med x = ${x}.`
    );
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: parenthesesSolution(params), decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildHintsDa(params) {
    return [`Gang først ${params.k} med begge led inde i parentesen, før du begynder at samle led eller flytte noget til den anden side.`];
  },
};

// ---------------------------------------------------------------------------
// linear-equation.fractions.v1 — HF-MAT-C-05-09: x/p + x/q = c
// (scoped to this one shape — the manuscript's own first worked example;
// the later "constant term plus a fraction on both sides" variant is
// documented as not covered by this closed-form generator)
// ---------------------------------------------------------------------------

export type FractionsParams = { p: number; q: number; x: number };

function buildFractionsCandidate(rng: Rng): FractionsParams {
  const p = pick(rng, [2, 3, 4]);
  const q = pick(rng, [2, 3, 4, 5, 6]);
  // x chosen as a multiple of both p and q so x/p and x/q are themselves
  // clean integers — matches the manuscript's own worked example
  // (x/2 + x/3 = 10, x=12) without needing fractional intermediate values.
  const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
  function gcd(a: number, b: number): number {
    return b === 0 ? a : gcd(b, a % b);
  }
  const commonMultiple = lcm(p, q);
  const x = commonMultiple * randInt(rng, -3, 3);
  return { p, q, x };
}

function validateFractionsParams(params: FractionsParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.x / params.p)) issues.push("x/p must be a clean integer");
  if (!Number.isInteger(params.x / params.q)) issues.push("x/q must be a clean integer");
  if (params.x === 0) issues.push("x must not be 0 — a degenerate, uninteresting instance");
  return issues;
}

function fractionsC(params: FractionsParams): number {
  return params.x / params.p + params.x / params.q;
}

export const linearEquationFractionsFamily: ExerciseFamilyDefinition<FractionsParams, DecimalField> = {
  familyId: "linear-equation.fractions.v1",
  generatorVersion: "linear-equation-advanced-v1",
  supportedLessonCodes: ["HF-MAT-C-05-09"],
  requiredConcepts: ["faelles-naevner-i-ligning", "gang-hele-ligningen-med-faellesnaevner"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): FractionsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildFractionsCandidate(rng);
      if (validateFractionsParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.fractions.v1: exhausted generation attempts without a valid instance");
  },

  validateParams: validateFractionsParams,

  referenceCheck(params, answerKey) {
    const equation = `x/${params.p}+x/${params.q}=${fractionsC(params)}`;
    return verifyEquationBySubstitution(equation, "x", answerKey.expected);
  },

  buildPromptDa(params) {
    return `Løs ligningen: x/${params.p} + x/${params.q} = ${fractionsC(params)}`;
  },

  buildExplanationDa(params) {
    const commonDenominator = (params.p * params.q) / gcdLocal(params.p, params.q);
    const multipliedConst = fractionsC(params) * commonDenominator;
    const coeffP = commonDenominator / params.p;
    const coeffQ = commonDenominator / params.q;
    return (
      `Vi ganger hele ligningen med fællesnævneren ${commonDenominator}: ${coeffP}x + ${coeffQ}x = ${multipliedConst}. ` +
      `Nu er brøkerne væk. Vi samler x-leddene: ${coeffP + coeffQ}x = ${multipliedConst}, og dividerer med ${coeffP + coeffQ}: x = ${params.x}.`
    );
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.x, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildHintsDa(params) {
    return [`Find fællesnævneren for ${params.p} og ${params.q}, og gang hvert led i hele ligningen med den.`];
  },
};

function gcdLocal(a: number, b: number): number {
  return b === 0 ? a : gcdLocal(b, a % b);
}
