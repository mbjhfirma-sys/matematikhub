import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { factorial, combinations, permutations } from "@/lib/math/combinatorics";

/**
 * combinatorics.mixed-word-problems.v1 — serves HF-MAT-C-21-12
 * ("Kombinatoriske problemer i virkeligheden"), the chapter's capstone:
 * realistic word problems across all four methods this chapter built
 * (multiplication, addition, combination, permutation), modeled directly
 * on the manuscript's own four scenarios (café-menu, kort-esser-eller-
 * konger, klasseudvalg, medaljefordeling) — the actual skill this lesson
 * tests is RECOGNIZING which method a scenario calls for, not computing
 * a new kind of number.
 */

const ASK_FOR_VALUES = ["multiplikation", "addition", "kombination", "permutation"] as const;

type MultiplicationScenario = { askFor: "multiplikation"; a: number; b: number };
type AdditionScenario = { askFor: "addition"; a: number; b: number };
type CombinationScenario = { askFor: "kombination"; n: number; r: number };
type PermutationScenario = { askFor: "permutation"; n: number; r: number };
export type MixedWordProblemsParams = MultiplicationScenario | AdditionScenario | CombinationScenario | PermutationScenario;

/** Product via repeated addition — a different mechanism from the `*`
 * operator `buildAnswerKey` itself uses, kept local to this family (not
 * imported from the counting-principles family, per this codebase's own
 * convention of self-contained per-family reference checks). */
function productViaRepeatedAddition(a: number, b: number): number {
  let sum = 0;
  for (let i = 0; i < a; i++) sum += b;
  return sum;
}

/** Pascal's-rule recursion — a different derivation from `combinations()`'s
 * own multiplicative shortcut, kept local to this family for the same
 * self-containment reason. */
function combinationsViaPascalRecursion(n: number, r: number): number {
  if (r < 0 || r > n) return 0;
  if (r === 0 || r === n) return 1;
  return combinationsViaPascalRecursion(n - 1, r - 1) + combinationsViaPascalRecursion(n - 1, r);
}

function buildCandidate(rng: Rng): MixedWordProblemsParams {
  const askFor = pick(rng, ASK_FOR_VALUES);
  if (askFor === "multiplikation" || askFor === "addition") {
    return { askFor, a: randInt(rng, 2, 6), b: randInt(rng, 2, 6) };
  }
  const n = randInt(rng, 5, 9);
  // r kept to 2-4 (not up to n−1) so the permutation branch's ordered-count
  // product stays a short, manuscript-scale multiplication, not a near-full
  // factorial — this lesson is about CHOOSING the right method, not about
  // crunching a long product.
  const r = randInt(rng, 2, Math.min(4, n - 1));
  return { askFor, n, r };
}

function validateParams(params: MixedWordProblemsParams): string[] {
  const issues: string[] = [];
  if (params.askFor === "multiplikation" || params.askFor === "addition") {
    if (!Number.isInteger(params.a) || params.a < 1) issues.push("a must be a positive integer");
    if (!Number.isInteger(params.b) || params.b < 1) issues.push("b must be a positive integer");
  } else {
    if (!Number.isInteger(params.n) || params.n < 2) issues.push("n must be an integer >= 2");
    if (!Number.isInteger(params.r) || params.r < 1 || params.r >= params.n) issues.push("r must be an integer with 1 <= r < n");
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const combinatoricsMixedWordProblemsFamily: ExerciseFamilyDefinition<MixedWordProblemsParams, DecimalField> = {
  familyId: "combinatorics.mixed-word-problems.v1",
  generatorVersion: "combinatorics-mixed-word-problems-v1",
  supportedLessonCodes: ["HF-MAT-C-21-12"],
  requiredConcepts: ["valg-af-taellemetode", "additionsprincippet", "multiplikationsprincippet", "kombination", "ordnet-valg"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "real_world_application"],

  generateParams(rng: Rng): MixedWordProblemsParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("combinatorics.mixed-word-problems.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    let expected: number;
    if (params.askFor === "multiplikation") expected = productViaRepeatedAddition(params.a, params.b);
    else if (params.askFor === "addition") expected = [params.b, params.a].reduce((s, v) => s + v, 0);
    else if (params.askFor === "kombination") expected = combinationsViaPascalRecursion(params.n, params.r);
    else expected = factorial(params.n) / factorial(params.n - params.r);
    return verifyByRecomputation(answerKey.expected, expected, 0, "combinatorics.mixed-word-problems.v1");
  },

  buildPromptDa(params) {
    if (params.askFor === "multiplikation") {
      return `En café tilbyder ${params.a} forskellige hovedretter og ${params.b} forskellige desserter. En menu består af én hovedret og én dessert, og alle kombinationer er mulige. Hvor mange forskellige menuer kan sammensættes?`;
    }
    if (params.askFor === "addition") {
      return `I et spil kort vil du vælge ét kort, der enten er ét af ${params.a} esser eller ét af ${params.b} konger (de to grupper overlapper ikke). Hvor mange mulige kort opfylder det?`;
    }
    if (params.askFor === "kombination") {
      return `Der er ${params.n} elever i en klasse, og ${params.r} af dem skal vælges til et udvalg, hvor alle har samme rolle. Hvor mange forskellige udvalg er der?`;
    }
    return `${params.n} deltagere konkurrerer om ${params.r} forskellige, navngivne præmier (fx guld og sølv). Hver deltager kan højst vinde én præmie. Hvor mange forskellige måder kan præmierne fordeles på?`;
  },

  buildAnswerKey(params): DecimalField {
    const expected =
      params.askFor === "multiplikation"
        ? params.a * params.b
        : params.askFor === "addition"
          ? params.a + params.b
          : params.askFor === "kombination"
            ? combinations(params.n, params.r)
            : permutations(params.n, params.r);
    return { kind: "decimal", expected, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.askFor === "multiplikation") {
      return `En menu består af to delvalg efter hinanden (hovedret, dessert), og alle kombinationer er tilladt — det kalder på multiplikationsprincippet: ${params.a} · ${params.b} = ${params.a * params.b} forskellige menuer.`;
    }
    if (params.askFor === "addition") {
      return `Du skal vælge ÉT kort, enten fra gruppen af esser eller fra gruppen af konger — de to grupper overlapper ikke, så det kalder på additionsprincippet: ${params.a} + ${params.b} = ${params.a + params.b} mulige kort.`;
    }
    if (params.askFor === "kombination") {
      return `Udvalgets medlemmer har SAMME rolle, så rækkefølgen betyder ikke noget — det kalder på kombinationsformlen: K(${params.n},${params.r}) = ${combinations(params.n, params.r)}.`;
    }
    const factors = Array.from({ length: params.r }, (_, i) => params.n - i).join(" · ");
    return `Præmierne er FORSKELLIGE (navngivne) roller, så rækkefølgen betyder noget — det kalder på et ordnet (multiplikationsprincip-baseret) antal: ${factors} = ${permutations(params.n, params.r)}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "multiplikation") return ["Flere delvalg efter hinanden, alle kombinationer tilladt → gang antallene sammen."];
    if (params.askFor === "addition") return ["Ét valg fra enten den ene eller den anden gruppe, grupperne overlapper ikke → læg antallene sammen."];
    if (params.askFor === "kombination") return ["Spørg: har de valgte elementer samme rolle? Hvis ja, betyder rækkefølgen ikke noget → brug kombinationsformlen."];
    return ["Spørg: har de valgte elementer FORSKELLIGE roller? Hvis ja, betyder rækkefølgen noget → brug det ordnede (multiplikationsprincip-baserede) antal."];
  },

  boundaryParams() {
    return [
      { askFor: "multiplikation", a: 4, b: 3 }, // manuscript 21-12: café menu, 4·3=12
      { askFor: "addition", a: 4, b: 4 }, // manuscript 21-12: esser+konger, 4+4=8
      { askFor: "kombination", n: 7, r: 2 }, // manuscript 21-12: klasseudvalg, K(7,2)=21
      { askFor: "permutation", n: 5, r: 2 }, // manuscript 21-12: medaljefordeling, 5·4=20
    ];
  },
};
