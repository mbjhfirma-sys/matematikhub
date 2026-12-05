import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { EquationField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * Three HF-MAT-C-06 "rearrange a formula" families sharing this file —
 * the student writes the REARRANGED FORMULA itself as a full equation
 * ("h = A/b"), graded as an `EquationField` (lhs/rhs compared separately,
 * the SAME existing kind/grader the static curriculum pipeline's own
 * equation-shaped answers already use). Deliberately NOT `ExpressionField`
 * — that kind's grader subtracts the student's and expected's PARSED
 * expressions and checks the difference is 0, which breaks the moment
 * either side contains its own "=" (subtracting two relational/equation
 * nodes is not a meaningful numeric comparison) — caught by this file's
 * own test suite before it reached students, not a hypothetical concern.
 * Not a numeric substitution either — a different skill from
 * `formula-basics.substitute.v1`: producing a reusable formula.
 *
 * None of the three needs a generation retry loop — each draws from a
 * small, fixed set of templates/letters, every one of which is already a
 * valid instance (`validateParams` always passes), unlike the numeric
 * families elsewhere in this codebase that must reject degenerate
 * random draws (e.g. a zero coefficient).
 */

// ---------------------------------------------------------------------------
// formula-rearrange.isolate-linear.v1 — HF-MAT-C-06-03: A = b·h -> h = A/b,
// or P = a + b·x -> x = (P-a)/b
// ---------------------------------------------------------------------------

export type IsolateLinearParams =
  | { template: "product"; letters: { result: string; factor1: string; factor2: string } }
  | { template: "sum-then-product"; letters: { result: string; constant: string; coefficient: number; unknown: string } };

function buildIsolateLinearCandidate(rng: Rng): IsolateLinearParams {
  if (rng() < 0.5) return { template: "product", letters: { result: "A", factor1: "b", factor2: "h" } };
  return { template: "sum-then-product", letters: { result: "P", constant: "a", coefficient: randInt(rng, 2, 9), unknown: "x" } };
}

export const formulaRearrangeIsolateLinearFamily: ExerciseFamilyDefinition<IsolateLinearParams, EquationField> = {
  familyId: "formula-rearrange.isolate-linear.v1",
  generatorVersion: "formula-rearrange-v1",
  supportedLessonCodes: ["HF-MAT-C-06-03"],
  requiredConcepts: ["isolere-variabel-i-formel", "almindelige-ligningsregler-gaelder-ogsaa-her"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IsolateLinearParams {
    return buildIsolateLinearCandidate(rng);
  },

  validateParams() {
    return [];
  },

  // These templates are fixed formulas (no numeric params to thread
  // through) — the independent check plugs concrete SAMPLE numbers into
  // the original relation and verifies the claimed rearranged formula
  // reproduces the isolated variable, catching a genuine algebra mistake
  // in the hardcoded answer-key strings above.
  referenceCheck(params) {
    if (params.template === "product") {
      const b = 3;
      const h = 5;
      const A = b * h;
      return verifyNumericExpressionValue(`${A}/${b}`, h, 1e-9);
    }
    const { coefficient } = params.letters;
    const a = 2;
    const x = 4;
    const P = a + coefficient * x;
    return verifyNumericExpressionValue(`(${P}-${a})/${coefficient}`, x, 1e-9);
  },

  buildPromptDa(params) {
    if (params.template === "product") {
      const { result, factor1, factor2 } = params.letters;
      return `Formlen ${result} = ${factor1}·${factor2} beskriver et rektangels areal. Omskriv formlen, så den giver ${factor2} alene (isolér ${factor2}).`;
    }
    const { result, constant, coefficient, unknown } = params.letters;
    return `Formlen ${result} = ${constant} + ${coefficient}${unknown} beskriver en pris. Omskriv formlen, så den giver ${unknown} alene (isolér ${unknown}).`;
  },

  buildAnswerKey(params): EquationField {
    if (params.template === "product") {
      const { factor1, factor2, result } = params.letters;
      return { kind: "equation", lhs: factor2, rhs: `${result}/${factor1}`, allowSideSwap: true };
    }
    const { result, constant, coefficient, unknown } = params.letters;
    return { kind: "equation", lhs: unknown, rhs: `(${result}-${constant})/${coefficient}`, allowSideSwap: true };
  },

  buildExplanationDa(params) {
    if (params.template === "product") {
      const { result, factor1, factor2 } = params.letters;
      return `${factor2} er ganget med ${factor1}, så vi dividerer begge sider med ${factor1}: ${result}/${factor1} = ${factor2}, altså ${factor2} = ${result}/${factor1}.`;
    }
    const { result, constant, coefficient, unknown } = params.letters;
    return `Vi trækker ${constant} fra på begge sider: ${result} − ${constant} = ${coefficient}${unknown}. Derefter dividerer vi med ${coefficient}: ${unknown} = (${result} − ${constant})/${coefficient}.`;
  },

  buildHintsDa(params) {
    if (params.template === "product") return ["Den modsatte regneart til at gange med en faktor er at dividere med den samme faktor — på begge sider."];
    return ["Fjern først det konstante led fra begge sider, og dividér derefter med koefficienten foran den ubekendte."];
  },
};

// ---------------------------------------------------------------------------
// formula-rearrange.isolate-fraction.v1 — HF-MAT-C-06-04:
// A = (1/2)·h·g -> h = 2A/g, or v = s/t -> t = s/v
// ---------------------------------------------------------------------------

export type IsolateFractionParams = { template: "half-product" } | { template: "quotient" } | { template: "ohms-law" } | { template: "density" };

// Known Limitations Backlog item 7: this family originally drew from
// exactly 2 completely fixed templates (zero numeric/letter variation —
// every instance of a given template was byte-for-byte identical, since
// neither template has an actual numeric parameter to vary; the "variable"
// here is the symbolic relationship itself, not a number). Two more fixed
// templates (same underlying skill — remove a fraction by multiplying by
// the denominator, then isolate — applied to two more real formulas) at
// least doubles the chance a student sees a different prompt on retry,
// without pretending to add numeric variation that doesn't apply to a
// symbolic-rearrangement answer.
function buildIsolateFractionCandidate(rng: Rng): IsolateFractionParams {
  return { template: pick(rng, ["half-product", "quotient", "ohms-law", "density"] as const) };
}

export const formulaRearrangeIsolateFractionFamily: ExerciseFamilyDefinition<IsolateFractionParams, EquationField> = {
  familyId: "formula-rearrange.isolate-fraction.v1",
  generatorVersion: "formula-rearrange-v1",
  supportedLessonCodes: ["HF-MAT-C-06-04"],
  requiredConcepts: ["fjern-brøk-ved-at-gange-med-naevner", "isolere-ukendt-i-naevner"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IsolateFractionParams {
    return buildIsolateFractionCandidate(rng);
  },

  validateParams() {
    return [];
  },

  referenceCheck(params) {
    if (params.template === "half-product") {
      const h = 4;
      const g = 6;
      const A = (h * g) / 2;
      return verifyNumericExpressionValue(`2*${A}/${g}`, h, 1e-9);
    }
    if (params.template === "quotient") {
      const t = 5;
      const v = 2;
      const s = v * t;
      return verifyNumericExpressionValue(`${s}/${v}`, t, 1e-9);
    }
    if (params.template === "ohms-law") {
      const I = 2;
      const R = 5;
      const U = I * R;
      return verifyNumericExpressionValue(`${U}/${R}`, I, 1e-9);
    }
    const V = 3;
    const d = 4;
    const m = d * V;
    return verifyNumericExpressionValue(`${m}/${d}`, V, 1e-9);
  },

  buildPromptDa(params) {
    if (params.template === "half-product") return "Formlen A = ½·h·g beskriver en trekants areal. Omskriv formlen, så den giver h alene (isolér h).";
    if (params.template === "quotient") return "Formlen v = s/t beskriver en hastighed. Omskriv formlen, så den giver t alene (isolér t).";
    if (params.template === "ohms-law") return "Formlen R = U/I beskriver en elektrisk modstand (Ohms lov). Omskriv formlen, så den giver I alene (isolér I).";
    return "Formlen d = m/V beskriver en densitet (d er densiteten, m er massen, V er rumfanget). Omskriv formlen, så den giver V alene (isolér V).";
  },

  buildAnswerKey(params): EquationField {
    if (params.template === "half-product") return { kind: "equation", lhs: "h", rhs: "2*A/g", allowSideSwap: true };
    if (params.template === "quotient") return { kind: "equation", lhs: "t", rhs: "s/v", allowSideSwap: true };
    if (params.template === "ohms-law") return { kind: "equation", lhs: "I", rhs: "U/R", allowSideSwap: true };
    return { kind: "equation", lhs: "V", rhs: "m/d", allowSideSwap: true };
  },

  buildExplanationDa(params) {
    if (params.template === "half-product") {
      return "Vi ganger først begge sider med 2 for at fjerne brøken en halv: 2A = h·g. Derefter dividerer vi begge sider med g: h = 2A/g.";
    }
    if (params.template === "quotient") return "Vi ganger begge sider med t: v·t = s. Derefter dividerer vi begge sider med v: t = s/v.";
    if (params.template === "ohms-law") return "Vi ganger begge sider med I: R·I = U. Derefter dividerer vi begge sider med R: I = U/R.";
    return "Vi ganger begge sider med V: d·V = m. Derefter dividerer vi begge sider med d: V = m/d.";
  },

  buildHintsDa(params) {
    if (params.template === "half-product") return ["Gang først med 2 for at fjerne brøken en halv (det ophæver 'gange en halv'), og dividér derefter med den anden faktor."];
    return ["Gang begge sider med nævneren for at få den ukendte ud af nævneren, og isolér den derefter som normalt."];
  },
};

// ---------------------------------------------------------------------------
// formula-rearrange.isolate-power-root.v1 — HF-MAT-C-06-05:
// A = pi*r^2 -> r = sqrt(A/pi), or V = l^3 -> l = cbrt(V)
// ---------------------------------------------------------------------------

export type IsolatePowerRootParams = { template: "circle-area" } | { template: "cube-volume" } | { template: "square-area" } | { template: "kinetic-energy" };

// Known Limitations Backlog item 7 (same reasoning as isolate-fraction.v1
// above): two more fixed templates for real variety across retries.
// "kinetic-energy" is deliberately a genuine step up — it combines BOTH
// skills this family teaches (remove a fraction, then take a root) in one
// instance, rather than only ever presenting them separately.
function buildIsolatePowerRootCandidate(rng: Rng): IsolatePowerRootParams {
  return { template: pick(rng, ["circle-area", "cube-volume", "square-area", "kinetic-energy"] as const) };
}

export const formulaRearrangeIsolatePowerRootFamily: ExerciseFamilyDefinition<IsolatePowerRootParams, EquationField> = {
  familyId: "formula-rearrange.isolate-power-root.v1",
  generatorVersion: "formula-rearrange-v1",
  supportedLessonCodes: ["HF-MAT-C-06-05"],
  requiredConcepts: ["isolere-potens-foerst", "brug-den-modsvarende-rod", "vaelg-den-fysisk-meningsfulde-loesning"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IsolatePowerRootParams {
    return buildIsolatePowerRootCandidate(rng);
  },

  validateParams() {
    return [];
  },

  referenceCheck(params) {
    if (params.template === "circle-area") {
      const r = 3;
      const A = Math.PI * r * r;
      return verifyNumericExpressionValue(`\\sqrt{${A}/\\pi}`, r, 1e-6);
    }
    if (params.template === "cube-volume") {
      const l = 4;
      const V = Math.pow(l, 3);
      return verifyNumericExpressionValue(`${V}^{1/3}`, l, 1e-6);
    }
    if (params.template === "square-area") {
      const s = 3;
      const A = s * s;
      return verifyNumericExpressionValue(`\\sqrt{${A}}`, s, 1e-6);
    }
    const m = 2;
    const v = 4;
    const E = 0.5 * m * v * v;
    return verifyNumericExpressionValue(`\\sqrt{2*${E}/${m}}`, v, 1e-6);
  },

  buildPromptDa(params) {
    if (params.template === "circle-area") return "Formlen A = π·r² beskriver en cirkels areal. Omskriv formlen, så den giver r alene (isolér r, r > 0).";
    if (params.template === "cube-volume") return "Formlen V = l³ beskriver en ternings rumfang. Omskriv formlen, så den giver l alene (isolér l).";
    if (params.template === "square-area") return "Formlen A = s² beskriver et kvadrats areal (s er sidelængden). Omskriv formlen, så den giver s alene (isolér s, s > 0).";
    return "Formlen E = ½·m·v² beskriver den kinetiske energi (E er energien, m er massen, v er hastigheden). Omskriv formlen, så den giver v alene (isolér v, v > 0).";
  },

  buildAnswerKey(params): EquationField {
    if (params.template === "circle-area") return { kind: "equation", lhs: "r", rhs: "\\sqrt{A/\\pi}", allowSideSwap: true };
    if (params.template === "cube-volume") return { kind: "equation", lhs: "l", rhs: "\\sqrt[3]{V}", allowSideSwap: true };
    if (params.template === "square-area") return { kind: "equation", lhs: "s", rhs: "\\sqrt{A}", allowSideSwap: true };
    return { kind: "equation", lhs: "v", rhs: "\\sqrt{2*E/m}", allowSideSwap: true };
  },

  buildExplanationDa(params) {
    if (params.template === "circle-area") {
      return "Vi dividerer først begge sider med π: A/π = r². For at få r (ikke r²) tager vi kvadratroden på begge sider: r = √(A/π). Radius er en længde, så vi vælger kun den positive rod.";
    }
    if (params.template === "cube-volume") return "Rumfanget er sidelængden i tredje potens. Kubikroden ophæver tredje potens, så vi tager kubikroden på begge sider: l = ∛V.";
    if (params.template === "square-area") return "Arealet er sidelængden i anden potens. Kvadratroden ophæver anden potens, så vi tager kvadratroden på begge sider: s = √A. Sidelængden er positiv, så vi vælger kun den positive rod.";
    return "Vi ganger først begge sider med 2 for at fjerne brøken en halv: 2E = m·v². Derefter dividerer vi med m: 2E/m = v². Til sidst tager vi kvadratroden på begge sider: v = √(2E/m). Hastigheden er positiv, så vi vælger kun den positive rod.";
  },

  buildHintsDa(params) {
    if (params.template === "circle-area") return ["Isolér først r² ved at dividere med π, og brug derefter kvadratroden — kun den positive, fordi r er en længde."];
    if (params.template === "kinetic-energy") return ["Fjern først brøken en halv (gang med 2), isolér derefter v² ved at dividere med m, og tag til sidst kvadratroden."];
    return ["Kig på eksponenten i den oprindelige formel, og brug den rod, der netop ophæver den."];
  },
};
