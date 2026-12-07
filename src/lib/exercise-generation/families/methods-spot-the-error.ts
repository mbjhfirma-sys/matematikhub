import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * methods.spot-the-error.v1 — HF-MAT-C-23-15 ("Typiske matematiske fejl").
 * The manuscript presents five concrete flawed calculations (double
 * negative, equation-balance, percent growth, function notation,
 * Pythagoras leg-vs-hypotenuse). Each scenario below is the SAME error
 * pattern with varied numbers; the asked-for answer is always the
 * CORRECT, rectified result — never the flawed one shown in the prompt.
 */

const PYTHAGOREAN_TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [9, 12, 15],
];

export type SpotTheErrorParams =
  | { scenario: "double-negative"; a: number; b: number }
  | { scenario: "equation-balance"; c: number; d: number; x: number }
  | { scenario: "percent-growth"; price: number; percent: number }
  | { scenario: "function-notation"; a: number; b: number; k: number }
  | { scenario: "pythagoras-leg"; hyp: number; leg: number; otherLeg: number };

function roundTo4(value: number): number {
  return Math.round(value * 10000) / 10000;
}

function buildCandidate(rng: Rng): SpotTheErrorParams {
  const scenario = pick(rng, ["double-negative", "equation-balance", "percent-growth", "function-notation", "pythagoras-leg"] as const);
  switch (scenario) {
    case "double-negative": {
      const a = randInt(rng, 3, 20);
      const b = randInt(rng, 1, 15);
      return { scenario, a, b };
    }
    case "equation-balance": {
      const c = randInt(rng, 2, 6);
      const x = randInt(rng, 2, 10);
      const d = randInt(rng, 1, 10);
      return { scenario, c, d, x };
    }
    case "percent-growth": {
      const price = randInt(rng, 2, 40) * 10;
      const percent = pick(rng, [5, 10, 15, 20, 25]);
      return { scenario, price, percent };
    }
    case "function-notation": {
      const a = pick(rng, [2, 3, 4, -2, -3]);
      const b = randInt(rng, -5, 5);
      const k = randInt(rng, 1, 8);
      return { scenario, a, b, k };
    }
    case "pythagoras-leg": {
      const [legA, legB, hyp] = pick(rng, PYTHAGOREAN_TRIPLES);
      return { scenario, hyp, leg: legA, otherLeg: legB };
    }
  }
}

function validateParams(params: SpotTheErrorParams): string[] {
  const issues: string[] = [];
  switch (params.scenario) {
    case "double-negative":
      if (params.a <= 0 || params.b <= 0) issues.push("a and b must be positive");
      break;
    case "equation-balance":
      if (params.c <= 0 || params.x <= 0) issues.push("c and x must be positive");
      break;
    case "percent-growth":
      if (params.price <= 0 || params.percent <= 0) issues.push("price and percent must be positive");
      break;
    case "function-notation":
      if (params.a === 0) issues.push("a must be non-zero");
      break;
    case "pythagoras-leg":
      if (params.leg <= 0 || params.hyp <= params.leg) issues.push("hyp must exceed leg");
      break;
  }
  return issues;
}

/** The correct, rectified result — computed independently from a second
 * derivation per scenario in `referenceCheck` below, never trusted from
 * this function alone. */
function correctResult(params: SpotTheErrorParams): number {
  switch (params.scenario) {
    case "double-negative":
      return params.a + params.b;
    case "equation-balance": {
      const e = params.c * params.x + params.d;
      return (e - params.d) / params.c;
    }
    case "percent-growth":
      return roundTo4(params.price * (1 + params.percent / 100));
    case "function-notation":
      return params.a * params.k + params.b;
    case "pythagoras-leg":
      return Math.sqrt(params.hyp * params.hyp - params.leg * params.leg);
  }
}

function flawedPromptDa(params: SpotTheErrorParams): string {
  switch (params.scenario) {
    case "double-negative":
      return `${params.a} − (−${params.b}) er regnet til ${params.a - params.b} (ved blot at trække ${params.b} fra ${params.a}).`;
    case "equation-balance": {
      const e = params.c * params.x + params.d;
      return `${params.c}x + ${params.d} = ${e} er løst ved kun at trække ${params.d} fra på venstre side, så ${params.c}x = ${e}, hvilket giver x = ${formatNumberDa(roundTo4(e / params.c))}.`;
    }
    case "percent-growth":
      return `En pris på ${params.price} kr. stiger ${params.percent} procent. Den nye pris er regnet til ${params.price + params.percent} kr. (ved at lægge ${params.percent} direkte til prisen).`;
    case "function-notation":
      return `f(x) = ${params.a}x ${params.b >= 0 ? "+" : "−"} ${Math.abs(params.b)}. f(${params.k}) er regnet som f gange ${params.k}, altså ${params.a} · ${params.k} = ${params.a * params.k}.`;
    case "pythagoras-leg":
      return `En retvinklet trekant har hypotenusen ${params.hyp} og en katete på ${params.leg}. Den anden katete er regnet som √(${params.hyp}² + ${params.leg}²) (ved at lægge kvadraterne sammen).`;
  }
}

const MAX_GENERATION_ATTEMPTS = 20;

export const methodsSpotTheErrorFamily: ExerciseFamilyDefinition<SpotTheErrorParams, DecimalField> = {
  familyId: "methods.spot-the-error.v1",
  generatorVersion: "methods-spot-the-error-v1",
  supportedLessonCodes: ["HF-MAT-C-23-15"],
  requiredConcepts: ["fortegnsregler", "ligningsbalance", "procentregning", "funktionsnotation", "pythagoras-hypotenuse-vs-katete"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SpotTheErrorParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("methods.spot-the-error.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    let recomputed: number;
    switch (params.scenario) {
      case "double-negative":
        recomputed = params.b + params.a;
        break;
      case "equation-balance":
        recomputed = ((params.c * params.x + params.d) - params.d) / params.c;
        break;
      case "percent-growth":
        recomputed = roundTo4(params.price + (params.percent / 100) * params.price);
        break;
      case "function-notation":
        recomputed = params.b + params.a * params.k;
        break;
      case "pythagoras-leg":
        recomputed = roundTo4(Math.sqrt((params.hyp - params.leg) * (params.hyp + params.leg)));
        break;
    }
    const claimed = answerKey.expected;
    if (Math.abs(roundTo4(recomputed) - claimed) > 0.0001) {
      return { ok: false, detail: `spot-the-error (${params.scenario}): independent recomputation gives ${recomputed}, but the answer key has ${claimed}` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `Her er en beregning med en fejl:\n\n${flawedPromptDa(params)}\n\nFind den korrekte værdi.`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: roundTo4(correctResult(params)), decimalPlaces: 4, absoluteTolerance: 0.0001 };
  },

  buildExplanationDa(params) {
    const correct = formatNumberDa(roundTo4(correctResult(params)));
    switch (params.scenario) {
      case "double-negative":
        return `At trække et negativt tal fra svarer til at lægge det positive tal til: ${params.a} − (−${params.b}) = ${params.a} + ${params.b} = ${correct}. Den oprindelige beregning glemte at vende fortegnet.`;
      case "equation-balance": {
        const e = params.c * params.x + params.d;
        return `En ligning skal bevare balancen: når ${params.d} trækkes fra venstre side, skal det også trækkes fra højre side. ${params.c}x + ${params.d} = ${e} ⟺ ${params.c}x = ${e - params.d} ⟺ x = ${correct}. Den oprindelige beregning glemte at trække ${params.d} fra højre side.`;
      }
      case "percent-growth":
        return `${params.percent} procent betyder ${params.percent} hundrededele af den oprindelige pris, ikke ${params.percent} kroner. Den nye pris er ${params.price} · (1 + ${params.percent}/100) = ${correct} kr. Den oprindelige beregning lagde ${params.percent} direkte til prisen i stedet for at beregne ${params.percent} procent af den.`;
      case "function-notation":
        return `f(x) betyder funktionsværdien ved x, ikke f ganget med x. f(${params.k}) = ${params.a}·${params.k} ${params.b >= 0 ? "+" : "−"} ${Math.abs(params.b)} = ${correct}. Den oprindelige beregning sprang additionen af ${params.b} over.`;
      case "pythagoras-leg":
        return `Hypotenusen er den LÆNGSTE side; en ukendt katete findes ved at SUBTRAHERE kvadraterne, ikke lægge dem sammen: √(${params.hyp}² − ${params.leg}²) = ${correct}. At lægge kvadraterne sammen ville give en side længere end hypotenusen, hvilket ikke kan passe i en retvinklet trekant.`;
    }
  },

  buildHintsDa(params) {
    switch (params.scenario) {
      case "double-negative":
        return ["Minus gange minus giver plus: a − (−b) = a + b."];
      case "equation-balance":
        return ["Hvad du gør på den ene side af lighedstegnet, skal du også gøre på den anden."];
      case "percent-growth":
        return ["Omregn procenten til en decimal (r = procent/100), og gang den oprindelige pris med (1 + r)."];
      case "function-notation":
        return ["f(k) betyder: sæt k ind på x's plads i hele forskriften — ikke kun gange f med k."];
      case "pythagoras-leg":
        return ["Isolér den ukendte katete ved at subtrahere: katete = √(hypotenuse² − anden katete²)."];
    }
  },

  boundaryParams() {
    return [
      { scenario: "double-negative", a: 5, b: 3 }, // manuscript: 5-(-3)=8
      { scenario: "equation-balance", c: 3, d: 4, x: 5 }, // manuscript: 3x+4=19, x=5
      { scenario: "percent-growth", price: 200, percent: 10 }, // manuscript: 200 up 10% = 220
      { scenario: "function-notation", a: 2, b: 1, k: 3 }, // manuscript: f(x)=2x+1, f(3)=7
      { scenario: "pythagoras-leg", hyp: 5, leg: 3, otherLeg: 4 }, // manuscript: hyp=5, leg=3, other=4
    ];
  },
};
