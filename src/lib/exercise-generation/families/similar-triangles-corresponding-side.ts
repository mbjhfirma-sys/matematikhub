import { pick, randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * similar-triangles.corresponding-side.v1 — HF-MAT-C-15-02 ("Tilsvarende
 * sider"). Targets the manuscript's own central warning directly ("Hvad
 * nu, hvis jeg ved en fejl sammenligner den store side... på otte med
 * den lille side på tre?") — triangle 2 uses a DIFFERENT letter set
 * (D,E,F, not A1/B1/C1) and the angle correspondence is given explicitly
 * and in a SHUFFLED order (simulating "trekanten er drejet"), so the
 * answer can only be found by following the stated angle correspondence
 * — never by assuming a matching letter/position.
 */

const VERTICES_1 = ["A", "B", "C"] as const;
const VERTICES_2 = ["D", "E", "F"] as const;
const PERMUTATIONS: readonly [number, number, number][] = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
];

export type CorrespondingSideParams = { mapping: readonly [number, number, number]; askIndex: number };

function oppositeEndpoints(vertices: readonly [string, string, string], index: number): [string, string] {
  const others = vertices.filter((_, i) => i !== index);
  return [others[0], others[1]];
}

function validateParams(params: CorrespondingSideParams): string[] {
  const issues: string[] = [];
  const sorted = [...params.mapping].sort();
  if (JSON.stringify(sorted) !== JSON.stringify([0, 1, 2])) issues.push("mapping must be a permutation of [0,1,2]");
  if (!(params.askIndex >= 0 && params.askIndex <= 2)) issues.push("askIndex must be 0, 1 or 2");
  return issues;
}

function buildCandidate(rng: Rng): CorrespondingSideParams {
  return { mapping: pick(rng, PERMUTATIONS), askIndex: randInt(rng, 0, 2) };
}

const MAX_GENERATION_ATTEMPTS = 20;

export const similarTrianglesCorrespondingSideFamily: ExerciseFamilyDefinition<CorrespondingSideParams, CategoricalField> = {
  familyId: "similar-triangles.corresponding-side.v1",
  generatorVersion: "similar-triangles-corresponding-side-v1",
  supportedLessonCodes: ["HF-MAT-C-15-02"],
  requiredConcepts: ["tilsvarende-sider-via-vinkler"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): CorrespondingSideParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("similar-triangles.corresponding-side.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const j = params.mapping[params.askIndex];
    const [e1, e2] = oppositeEndpoints(VERTICES_2, j);
    const claimed = answerKey.accepted;
    const expectedForms = [`${e1}${e2}`, `${e2}${e1}`];
    const ok = expectedForms.every((f) => claimed.includes(f)) && claimed.length === 2;
    if (!ok) {
      return { ok: false, detail: `corresponding-side: independently expects accepted=["${expectedForms[0]}","${expectedForms[1]}"], but got ${JSON.stringify(claimed)}` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    const correspondences = VERTICES_1.map((v1, i) => `vinkel ${v1} er lige stor med vinkel ${VERTICES_2[params.mapping[i]]}`).join(", ");
    const [e1, e2] = oppositeEndpoints(VERTICES_1, params.askIndex);
    return `To trekanter er ensvinklede: ${correspondences}. Hvilken side i den anden trekant svarer til side ${e1}${e2} i den første trekant?`;
  },

  buildAnswerKey(params): CategoricalField {
    const j = params.mapping[params.askIndex];
    const [e1, e2] = oppositeEndpoints(VERTICES_2, j);
    return { kind: "categorical", accepted: [`${e1}${e2}`, `${e2}${e1}`], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const j = params.mapping[params.askIndex];
    const [e1, e2] = oppositeEndpoints(VERTICES_1, params.askIndex);
    const [f1, f2] = oppositeEndpoints(VERTICES_2, j);
    const v1 = VERTICES_1[params.askIndex];
    const v2 = VERTICES_2[j];
    return `Side ${e1}${e2} ligger over for vinkel ${v1}. Da vinkel ${v1} er lige stor med vinkel ${v2}, er det siden over for ${v2} — altså ${f1}${f2} — der svarer til ${e1}${e2}. Det afgøres af vinklerne, ikke af, hvor siderne ser ud til at pege på tegningen.`;
  },

  buildHintsDa() {
    return ["Find først, hvilken vinkel i den anden trekant der er lige stor med den vinkel, siden ligger over for.", "Den tilsvarende side ligger over for DEN vinkel — ikke nødvendigvis den side, der ser mest ens ud."];
  },

  boundaryParams() {
    return [
      { mapping: [0, 1, 2], askIndex: 0 },
      { mapping: [1, 2, 0], askIndex: 1 },
      { mapping: [2, 0, 1], askIndex: 2 },
    ];
  },
};
