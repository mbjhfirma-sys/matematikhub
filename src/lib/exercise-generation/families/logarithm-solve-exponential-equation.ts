import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * logarithm.solve-exponential-equation.v1 — HF-MAT-C-12-04 ("Løsning af
 * eksponentialligninger", a^x=c) and HF-MAT-C-12-05
 * ("Eksponentialligninger med begyndelsesværdi", b·a^x=c). The second
 * lesson's own equation is the direct generalization of the first's
 * (b=1) — one family, two templates, the "with-b" one requiring the
 * extra "isolate the power by dividing by b first" step the "pure"
 * template never needs. Mathematically the same x=log(.)/log(a) shape
 * `exponential-function.doubling-constant.v1`/`.halving-constant.v1`
 * already use for the SPECIAL cases c=2/c=0,5 — but this lesson's own
 * ask is a GENERAL positive c with no doubling/halving framing, so a
 * dedicated family is the right call rather than a third template
 * bolted onto either of those two.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type LogarithmSolveExponentialEquationParams = { template: "pure"; a: number; c: number } | { template: "with-b"; a: number; b: number; c: number; percentSigned: number };

function buildCandidate(rng: Rng): LogarithmSolveExponentialEquationParams {
  if (rng() < 0.5) {
    const a = pick(rng, [2, 3, 4, 5, 6, 7, 8, 9] as const);
    const c = randInt(rng, 2, 999);
    return { template: "pure", a, c };
  }
  let percentSigned = randInt(rng, -40, 60);
  if (percentSigned === 0) percentSigned = 5;
  const a = Math.round((1 + percentSigned / 100) * 100) / 100;
  const b = randInt(rng, 2, 50) * 1000;
  const c = randInt(rng, 2, 50) * 1000;
  return { template: "with-b", a, b, c, percentSigned };
}

function validateParams(params: LogarithmSolveExponentialEquationParams): string[] {
  const issues: string[] = [];
  if (params.a <= 0 || Math.abs(params.a - 1) < 1e-9) issues.push("a must be positive and not equal to 1");
  if (params.c <= 0) issues.push("c must be positive");
  if (params.template === "with-b" && params.b <= 0) issues.push("b must be positive");
  return issues;
}

function roundTo(value: number, places: number): number {
  const factor = Math.pow(10, places);
  return Math.round(value * factor) / factor;
}

function formatA(a: number): string {
  return a.toString().replace(".", ",");
}

export const logarithmSolveExponentialEquationFamily: ExerciseFamilyDefinition<LogarithmSolveExponentialEquationParams, DecimalField> = {
  familyId: "logarithm.solve-exponential-equation.v1",
  generatorVersion: "logarithm-solve-exponential-equation-v1",
  supportedLessonCodes: ["HF-MAT-C-12-04", "HF-MAT-C-12-05"],
  requiredConcepts: ["x-lig-log-c-over-log-a", "isoler-potensen-foerst-ved-begyndelsesvaerdi"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice", "mathematical_reasoning", "real_world_application"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): LogarithmSolveExponentialEquationParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("logarithm.solve-exponential-equation.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // `\log` (LaTeX), not bare "log" — see this chapter's own
  // logarithm.evaluate.v1 for why bare "log" silently cancels out of a
  // ratio instead of computing an actual logarithm (the bug found and
  // fixed in exponential-function.doubling-constant.v1 earlier this
  // session, applied correctly here from the start).
  referenceCheck(params, answerKey) {
    if (params.template === "pure") {
      return verifyNumericExpressionValue(`\\log(${params.c})/\\log(${params.a})`, answerKey.expected, 0.001);
    }
    return verifyNumericExpressionValue(`\\log(${params.c}/${params.b})/\\log(${params.a})`, answerKey.expected, 0.01);
  },

  buildPromptDa(params) {
    if (params.template === "pure") {
      return `Løs ligningen ${params.a}^x = ${params.c} for x. Angiv svaret med 3 decimaler.`;
    }
    const changeWord = params.percentSigned > 0 ? "vokser" : "falder";
    return `En opsparing på ${params.b} kr. ${changeWord} ${Math.abs(params.percentSigned)} %/år, uden indskud eller hævning. Hvornår når opsparingen ${params.c} kr.? Angiv svaret (antal år) med 2 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    if (params.template === "pure") {
      return { kind: "decimal", expected: roundTo(Math.log10(params.c) / Math.log10(params.a), 3), decimalPlaces: 3, absoluteTolerance: 0.001 };
    }
    return { kind: "decimal", expected: roundTo(Math.log10(params.c / params.b) / Math.log10(params.a), 2), decimalPlaces: 2, absoluteTolerance: 0.01 };
  },

  buildExplanationDa(params) {
    if (params.template === "pure") {
      const result = roundTo(Math.log10(params.c) / Math.log10(params.a), 3);
      return `Tag log på begge sider: log(${params.a}^x) = log(${params.c}). Brug potensreglen: x·log(${params.a}) = log(${params.c}). Isoler x: x = log(${params.c})/log(${params.a}) ≈ ${result.toFixed(3).replace(".", ",")}.`;
    }
    const ratio = params.c / params.b;
    const result = roundTo(Math.log10(ratio) / Math.log10(params.a), 2);
    // .toFixed(6), not a raw .toString() — c/b is often a genuinely
    // repeating decimal (e.g. 14000/37000 = 0.3783783783783784), the
    // same unrounded-float leak this session already fixed in chapter
    // 11's own families.
    const ratioDisplay = ratio.toFixed(6).replace(".", ",");
    return (
      `Isolér først potensen ved at dividere begge sider med begyndelsesværdien ${params.b}: ${formatA(params.a)}^x = ${params.c}/${params.b} = ${ratioDisplay}. ` +
      `Tag derefter log på begge sider og brug potensreglen: x = log(${ratioDisplay})/log(${formatA(params.a)}) ≈ ${result.toFixed(2).replace(".", ",")} år.`
    );
  },

  buildHintsDa(params) {
    if (params.template === "pure") return ["Tag log på begge sider, brug potensreglen til at flytte x ned som faktor, og isolér x ved division med log(a)."];
    return ["Isolér først potensen a^x ved at dividere begge sider med begyndelsesværdien. Løs derefter som en almindelig a^x=c-ligning med logaritmer."];
  },

  // The lesson's own explicitly-named wrong method: dividing the TOTAL
  // percentage change by the per-year rate, instead of using logarithms —
  // only reported when that's actually a different value.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.template !== "with-b") return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    const totalChangePercent = (params.c / params.b - 1) * 100;
    const naiveGuess = totalChangePercent / params.percentSigned;
    const correct = roundTo(Math.log10(params.c / params.b) / Math.log10(params.a), 2);
    if (roundTo(naiveGuess, 2) === correct) return undefined;
    if (Math.abs(num - naiveGuess) < 0.05) {
      return `Det ligner, du har divideret den samlede procentvise ændring med den årlige rate (${totalChangePercent.toFixed(2).replace(".", ",")} % ÷ ${params.percentSigned} %) i stedet for at bruge logaritmer. Det er forkert, fordi hvert års ændring beregnes af det AKTUELLE (allerede ændrede) beløb, ikke af begyndelsesværdien.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { template: "pure", a: 3, c: 20 },
      { template: "with-b", a: 1.05, b: 8000, c: 10000, percentSigned: 5 },
    ];
  },
};
