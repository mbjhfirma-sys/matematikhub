import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { correctRelationship, ROLE_NAME_DA, RELATIONSHIP_NAME_DA, type TriangleSideRole } from "@/lib/validation/triangle-task";

/**
 * triangle-trig.choose-function.v1 — HF-MAT-C-17-11 ("Valg mellem
 * sinus, cosinus og tangens"). Reuses `correctRelationship` from
 * `src/lib/validation/triangle-task.ts` directly — the SAME lookup
 * every triangle-task family in this chapter already trusts for its
 * own `referenceCheck`, here promoted to the actual graded skill
 * itself: given which two side-roles a task is ABOUT, which function
 * connects them?
 */

const ROLE_PAIRS: readonly [TriangleSideRole, TriangleSideRole][] = [
  ["hypotenuse", "opposite"],
  ["hypotenuse", "adjacent"],
  ["opposite", "adjacent"],
];

export type ChooseFunctionParams = { knownRole: TriangleSideRole; unknownRole: TriangleSideRole };

function validateParams(params: ChooseFunctionParams): string[] {
  const issues: string[] = [];
  if (params.knownRole === params.unknownRole) issues.push("knownRole and unknownRole must differ");
  if (correctRelationship(params.knownRole, params.unknownRole) === null) issues.push("knownRole/unknownRole pair does not map to a trigonometric relationship");
  return issues;
}

function buildCandidate(rng: Rng): ChooseFunctionParams {
  const pair = pick(rng, ROLE_PAIRS);
  const [first, second] = rng() < 0.5 ? pair : [pair[1], pair[0]];
  return { knownRole: first, unknownRole: second };
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTrigChooseFunctionFamily: ExerciseFamilyDefinition<ChooseFunctionParams, CategoricalField> = {
  familyId: "triangle-trig.choose-function.v1",
  generatorVersion: "triangle-trig-choose-function-v1",
  supportedLessonCodes: ["HF-MAT-C-17-11"],
  requiredConcepts: ["valg-af-sin-cos-tan-efter-sider"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ChooseFunctionParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-trig.choose-function.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = correctRelationship(params.knownRole, params.unknownRole);
    const claimed = answerKey.accepted[0];
    const recomputedDa = recomputed ? RELATIONSHIP_NAME_DA[recomputed] : null;
    if (recomputedDa !== claimed) {
      return { ok: false, detail: `choose-function: ${params.knownRole}/${params.unknownRole} independently maps to "${recomputedDa}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `I en retvinklet trekant kender du ${ROLE_NAME_DA[params.knownRole]} og søger ${ROLE_NAME_DA[params.unknownRole]}. Hvilken trigonometrisk funktion forbinder de to — sinus, cosinus eller tangens?`;
  },

  buildAnswerKey(params): CategoricalField {
    const rel = correctRelationship(params.knownRole, params.unknownRole);
    if (!rel) throw new Error("buildAnswerKey called with an invalid role pair — validateParams should have caught this first");
    return { kind: "categorical", accepted: [RELATIONSHIP_NAME_DA[rel]], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const rel = correctRelationship(params.knownRole, params.unknownRole)!;
    const relDa = RELATIONSHIP_NAME_DA[rel];
    return `${ROLE_NAME_DA[params.knownRole][0].toUpperCase()}${ROLE_NAME_DA[params.knownRole].slice(1)} og ${ROLE_NAME_DA[params.unknownRole]} er netop de to sider, ${relDa} forbinder — derfor er ${relDa} den rigtige funktion her.`;
  },

  buildHintsDa() {
    return ["Modstående+hypotenuse → sinus. Hosliggende+hypotenuse → cosinus. Modstående+hosliggende → tangens."];
  },

  boundaryParams() {
    return [
      { knownRole: "hypotenuse", unknownRole: "opposite" },
      { knownRole: "hypotenuse", unknownRole: "adjacent" },
      { knownRole: "opposite", unknownRole: "adjacent" },
    ];
  },
};
