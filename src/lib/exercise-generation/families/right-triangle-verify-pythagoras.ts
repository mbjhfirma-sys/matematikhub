import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * right-triangle.verify-pythagoras.v1 — HF-MAT-C-16-02 ("Pythagoras'
 * sætning"). Verifies a²+b²=c² (ja/nej) rather than solving for an
 * unknown side (HF-MAT-C-16-04/16-05's own job). Deliberately includes
 * the manuscript's own explicitly-named misconception (cClaimed=a+b,
 * "just add the legs") as one of the "nej" generation paths, alongside
 * a generic wrong value.
 */

const TRIPLES: readonly [number, number, number][] = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [9, 12, 15],
  [20, 21, 29],
];

export type VerifyPythagorasParams = { a: number; b: number; cClaimed: number };

function holds(params: VerifyPythagorasParams): boolean {
  return params.a * params.a + params.b * params.b === params.cClaimed * params.cClaimed;
}

function buildCandidate(rng: Rng): VerifyPythagorasParams {
  const triple = pick(rng, TRIPLES);
  const [leg1, leg2] = rng() < 0.5 ? [triple[0], triple[1]] : [triple[1], triple[0]];
  if (rng() < 0.5) {
    return { a: leg1, b: leg2, cClaimed: triple[2] };
  }
  if (rng() < 0.5) {
    return { a: leg1, b: leg2, cClaimed: leg1 + leg2 };
  }
  const offset = randInt(rng, 1, 5) * (rng() < 0.5 ? 1 : -1);
  let cClaimed = triple[2] + offset;
  if (cClaimed <= 0) cClaimed = triple[2] + Math.abs(offset);
  return { a: leg1, b: leg2, cClaimed };
}

function validateParams(params: VerifyPythagorasParams): string[] {
  const issues: string[] = [];
  if (!(params.a > 0)) issues.push("a must be positive");
  if (!(params.b > 0)) issues.push("b must be positive");
  if (!(params.cClaimed > 0)) issues.push("cClaimed must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const rightTriangleVerifyPythagorasFamily: ExerciseFamilyDefinition<VerifyPythagorasParams, CategoricalField> = {
  familyId: "right-triangle.verify-pythagoras.v1",
  generatorVersion: "right-triangle-verify-pythagoras-v1",
  supportedLessonCodes: ["HF-MAT-C-16-02"],
  requiredConcepts: ["a-i-anden-plus-b-i-anden-lig-c-i-anden"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): VerifyPythagorasParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("right-triangle.verify-pythagoras.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = holds(params) ? "ja" : "nej";
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) {
      return { ok: false, detail: `verify-pythagoras: a=${params.a},b=${params.b},cClaimed=${params.cClaimed} independently classifies as "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `En trekant har kateterne ${formatNumberDa(params.a)} og ${formatNumberDa(params.b)}, og den påstås at have hypotenusen ${formatNumberDa(params.cClaimed)}. Stemmer det med Pythagoras' sætning (a²+b²=c²)?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [holds(params) ? "ja" : "nej"], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const aa = params.a * params.a;
    const bb = params.b * params.b;
    const sum = aa + bb;
    const cc = params.cClaimed * params.cClaimed;
    if (holds(params)) {
      return `${params.a}²+${params.b}² = ${aa}+${bb} = ${sum}, og ${params.cClaimed}² = ${cc} — de er lige store, så det stemmer (JA).`;
    }
    const sumOfLegs = params.a + params.b;
    const legSumNote = params.cClaimed === sumOfLegs ? ` Bemærk: ${params.a}+${params.b}=${sumOfLegs} er IKKE det samme som hypotenusen — man skal kvadrere og lægge sammen, ikke bare lægge kateterne sammen.` : "";
    return `${params.a}²+${params.b}² = ${aa}+${bb} = ${sum}, men ${params.cClaimed}² = ${cc} — de er IKKE lige store, så det stemmer ikke (NEJ).${legSumNote}`;
  },

  buildHintsDa() {
    return ["Kvadrer begge kateter og læg kvadraterne sammen — sammenlign derefter med hypotenusens eget kvadrat (ikke med hypotenusen selv, og ikke med summen af kateterne)."];
  },

  boundaryParams() {
    return [
      { a: 3, b: 4, cClaimed: 5 },
      { a: 6, b: 8, cClaimed: 10 },
      { a: 6, b: 8, cClaimed: 14 }, // the manuscript's own named misconception (just adding the legs)
      { a: 5, b: 12, cClaimed: 13 },
    ];
  },
};
