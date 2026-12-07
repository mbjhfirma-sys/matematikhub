import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * combinatorics.counting-principles.v1 — serves HF-MAT-C-21-03
 * ("Additionsprincippet", m+n), HF-MAT-C-21-04 ("Multiplikationsprincippet",
 * m·n) and HF-MAT-C-21-05 ("Kombination af addition- og
 * multiplikationsprincip" — two multiplicative branches, summed). Three
 * closely related lessons on the SAME two underlying operations
 * (disjoint-group sum, sequential-choice product), each lesson forced to
 * its own single `askFor` via `ASK_FOR_WEIGHTS_BY_LESSON` rather than
 * weighted, since each is a genuinely distinct skill the manuscript
 * teaches in its own right (not a difficulty spectrum of one skill).
 */

type AskFor = "addition" | "multiplication" | "combined";

type Addition = { askFor: "addition"; groupSizes: number[] };
type Multiplication = { askFor: "multiplication"; stepCounts: number[] };
type Combined = { askFor: "combined"; branches: [number, number][] };
export type CountingPrinciplesParams = Addition | Multiplication | Combined;

/** Product of `factors`, computed via repeated addition (no `*` operator
 * at all) — a genuinely different mechanism from `.reduce((a,b)=>a*b,1)`,
 * grounded directly in the manuscript's own "multiplikation er gentagen
 * addition" framing (HF-MAT-C-21-01). Used only as the independent
 * reference-check oracle for the "multiplication"/"combined" branches. */
function productViaRepeatedAddition(factors: number[]): number {
  let acc = 1;
  for (const f of factors) {
    let sum = 0;
    for (let i = 0; i < f; i++) sum += acc;
    acc = sum;
  }
  return acc;
}

function buildCandidate(rng: Rng, askFor: AskFor): CountingPrinciplesParams {
  if (askFor === "addition") {
    const groupCount = randInt(rng, 2, 3);
    const groupSizes = Array.from({ length: groupCount }, () => randInt(rng, 2, 9));
    return { askFor, groupSizes };
  }
  if (askFor === "multiplication") {
    const stepCount = randInt(rng, 2, 3);
    const stepCounts = Array.from({ length: stepCount }, () => randInt(rng, 2, 6));
    return { askFor, stepCounts };
  }
  const branches: [number, number][] = [
    [randInt(rng, 2, 5), randInt(rng, 2, 5)],
    [randInt(rng, 2, 5), randInt(rng, 2, 5)],
  ];
  return { askFor: "combined", branches };
}

function validateParams(params: CountingPrinciplesParams): string[] {
  const issues: string[] = [];
  if (params.askFor === "addition") {
    if (params.groupSizes.length < 2) issues.push("addition needs at least 2 disjoint groups");
    if (params.groupSizes.some((g) => !Number.isInteger(g) || g < 1)) issues.push("every group size must be a positive integer");
  } else if (params.askFor === "multiplication") {
    if (params.stepCounts.length < 2) issues.push("multiplication needs at least 2 sequential steps");
    if (params.stepCounts.some((s) => !Number.isInteger(s) || s < 1)) issues.push("every step count must be a positive integer");
  } else {
    if (params.branches.length < 2) issues.push("combined needs at least 2 branches");
    if (params.branches.some(([a, b]) => !Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b < 1)) issues.push("every branch factor must be a positive integer");
  }
  return issues;
}

const ASK_FOR_BY_LESSON: Record<string, AskFor> = {
  "HF-MAT-C-21-03": "addition",
  "HF-MAT-C-21-04": "multiplication",
  "HF-MAT-C-21-05": "combined",
};

const MAX_GENERATION_ATTEMPTS = 20;

export const combinatoricsCountingPrinciplesFamily: ExerciseFamilyDefinition<CountingPrinciplesParams, DecimalField> = {
  familyId: "combinatorics.counting-principles.v1",
  generatorVersion: "combinatorics-counting-principles-v1",
  supportedLessonCodes: ["HF-MAT-C-21-03", "HF-MAT-C-21-04", "HF-MAT-C-21-05"],
  requiredConcepts: ["additionsprincippet", "multiplikationsprincippet", "disjunkte-grupper", "sekventielle-delvalg"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): CountingPrinciplesParams {
    const askFor = ASK_FOR_BY_LESSON[context.catalogueCode] ?? "addition";
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, askFor);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("combinatorics.counting-principles.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    let expected: number;
    if (params.askFor === "addition") {
      expected = [...params.groupSizes].reverse().reduce((sum, g) => sum + g, 0);
    } else if (params.askFor === "multiplication") {
      expected = productViaRepeatedAddition(params.stepCounts);
    } else {
      expected = params.branches.reduce((sum, [a, b]) => sum + productViaRepeatedAddition([a, b]), 0);
    }
    return verifyByRecomputation(answerKey.expected, expected, 0, "combinatorics.counting-principles.v1");
  },

  buildPromptDa(params) {
    if (params.askFor === "addition") {
      const list = params.groupSizes.map((g, i) => `${g} muligheder i gruppe ${i + 1}`).join(", ");
      return `Du skal vælge én mulighed i alt, enten fra den ene gruppe eller den anden (grupperne overlapper ikke): ${list}. Hvor mange muligheder har du i alt?`;
    }
    if (params.askFor === "multiplication") {
      const list = params.stepCounts.map((s, i) => `${s} muligheder for delvalg ${i + 1}`).join(", ");
      return `Et valg består af ${params.stepCounts.length} delvalg efter hinanden: ${list}. Alle kombinationer af delvalgene er tilladt. Hvor mange forskellige sammensætninger er der i alt?`;
    }
    const list = params.branches.map(([a, b], i) => `gren ${i + 1} har ${a} muligheder, hver med ${b} undermuligheder`).join("; ");
    return `Du skal vælge enten den ene gren eller den anden (grenene overlapper ikke), og inden for den valgte gren skal der foretages to delvalg efter hinanden: ${list}. Hvor mange muligheder er der i alt?`;
  },

  buildAnswerKey(params): DecimalField {
    const expected =
      params.askFor === "addition"
        ? params.groupSizes.reduce((sum, g) => sum + g, 0)
        : params.askFor === "multiplication"
          ? params.stepCounts.reduce((product, s) => product * s, 1)
          : params.branches.reduce((sum, [a, b]) => sum + a * b, 0);
    return { kind: "decimal", expected, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    if (params.askFor === "addition") {
      const sum = params.groupSizes.reduce((s, g) => s + g, 0);
      return `Grupperne er disjunkte (overlapper ikke), og du vælger kun fra én af dem. Additionsprincippet: læg antallene sammen: ${params.groupSizes.join(" + ")} = ${sum}.`;
    }
    if (params.askFor === "multiplication") {
      const product = params.stepCounts.reduce((p, s) => p * s, 1);
      return `Hvert delvalg foretages uafhængigt af de andre, og alle kombinationer er mulige. Multiplikationsprincippet: gang antallene sammen: ${params.stepCounts.join(" · ")} = ${product}.`;
    }
    const branchResults = params.branches.map(([a, b]) => a * b);
    const total = branchResults.reduce((s, v) => s + v, 0);
    const branchText = params.branches.map(([a, b], i) => `${a} · ${b} = ${branchResults[i]}`).join(", ");
    return `Inden for hver gren ganges delvalgenes antal sammen (multiplikationsprincippet): ${branchText}. Grenene er disjunkte, så deres resultater lægges sammen (additionsprincippet): ${branchResults.join(" + ")} = ${total}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "addition") return ["Når du vælger enten fra den ene gruppe eller den anden, og grupperne ikke overlapper, lægger du antallene sammen."];
    if (params.askFor === "multiplication") return ["Når et valg består af flere delvalg efter hinanden, og alle kombinationer er tilladt, ganger du antallene sammen."];
    return ["Gang muligheder sammen INDEN I hver gren, og læg de færdige grenes antal sammen, når du vælger enten den ene gren eller den anden."];
  },

  boundaryParams() {
    return [
      { askFor: "addition", groupSizes: [4, 3] }, // manuscript 21-03: 4+3 = 7
      { askFor: "multiplication", stepCounts: [3, 4] }, // manuscript 21-04: 3·4 = 12
      { askFor: "multiplication", stepCounts: [3, 4, 2] }, // manuscript 21-04: 3·4·2 = 24
      { askFor: "combined", branches: [[3, 2], [2, 4]] }, // manuscript 21-05: 3·2 + 2·4 = 14
    ];
  },
};
