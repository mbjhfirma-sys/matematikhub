import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * angle-basics.classify.v1 — HF-MAT-C-14-02 ("Vinkler"). Mirrors the
 * manuscript's own practice shape directly (its own "vurdér 25°, 90° og
 * 155°, inden jeg viser svarene" exercise) — a 4-way `CategoricalField`
 * over spids/ret/stump/lige. Picks the target category first, then
 * generates a concrete angle consistent with it, so "ret" (exactly 90°)
 * and "lige" (exactly 180°) are reliably reachable rather than
 * near-zero-probability accidents of a continuous draw.
 */

export type AngleClassifyParams = { angleDegrees: number };
export type AngleClass = "spids" | "ret" | "stump" | "lige";

const CATEGORIES: AngleClass[] = ["spids", "ret", "stump", "lige"];

function classify(angleDegrees: number): AngleClass {
  if (angleDegrees === 180) return "lige";
  if (angleDegrees === 90) return "ret";
  if (angleDegrees < 90) return "spids";
  return "stump";
}

function buildCandidate(rng: Rng): AngleClassifyParams {
  const target = pick(rng, CATEGORIES);
  if (target === "ret") return { angleDegrees: 90 };
  if (target === "lige") return { angleDegrees: 180 };
  if (target === "spids") return { angleDegrees: randInt(rng, 1, 89) };
  return { angleDegrees: randInt(rng, 91, 179) };
}

function validateParams(params: AngleClassifyParams): string[] {
  const issues: string[] = [];
  if (!(params.angleDegrees > 0 && params.angleDegrees <= 180)) issues.push("angleDegrees must be in (0,180]");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const angleBasicsClassifyFamily: ExerciseFamilyDefinition<AngleClassifyParams, CategoricalField> = {
  familyId: "angle-basics.classify.v1",
  generatorVersion: "angle-basics-classify-v1",
  supportedLessonCodes: ["HF-MAT-C-14-02"],
  requiredConcepts: ["spids-ret-stump-lige-vinkel"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): AngleClassifyParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("angle-basics.classify.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const recomputed = classify(params.angleDegrees);
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) {
      return { ok: false, detail: `angle-basics.classify: angleDegrees=${params.angleDegrees} independently classifies as "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `En vinkel er på ${params.angleDegrees}°. Er den spids, ret, stump eller lige?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [classify(params.angleDegrees)], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const cls = classify(params.angleDegrees);
    if (cls === "ret") return `${params.angleDegrees}° er præcis 90° — det er en RET vinkel.`;
    if (cls === "lige") return `${params.angleDegrees}° er præcis 180° — det er en LIGE vinkel (benene peger i hver sin retning langs en ret linje).`;
    if (cls === "spids") return `${params.angleDegrees}° er mindre end 90° — det er en SPIDS vinkel.`;
    return `${params.angleDegrees}° ligger mellem 90° og 180° — det er en STUMP vinkel.`;
  },

  buildHintsDa() {
    return ["Sammenlign vinklen med 90° og 180°: under 90° er spids, præcis 90° er ret, mellem 90° og 180° er stump, og præcis 180° er lige."];
  },

  boundaryParams() {
    return [{ angleDegrees: 1 }, { angleDegrees: 89 }, { angleDegrees: 90 }, { angleDegrees: 91 }, { angleDegrees: 179 }, { angleDegrees: 180 }];
  },
};
