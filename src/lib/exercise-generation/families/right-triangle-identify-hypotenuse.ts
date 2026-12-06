import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * right-triangle.identify-hypotenuse.v1 — HF-MAT-C-16-01 ("Den
 * retvinklede trekant"). Targets the manuscript's own explicit test
 * directly ("Prøv selv at markere hypotenusen i en trekant, hvor den
 * rette vinkel ligger ved A i stedet for C") — two templates covering
 * both directions of the right-angle-vertex <-> hypotenuse relationship,
 * with the right angle NOT always at C.
 */

const VERTICES = ["A", "B", "C"] as const;
type Vertex = (typeof VERTICES)[number];

type FromRightAngle = { template: "from-right-angle"; rightAngleVertex: Vertex };
type FromHypotenuseSide = { template: "from-hypotenuse-side"; rightAngleVertex: Vertex };
export type IdentifyHypotenuseParams = FromRightAngle | FromHypotenuseSide;

function hypotenuseEndpoints(rightAngleVertex: Vertex): [string, string] {
  const others = VERTICES.filter((v) => v !== rightAngleVertex);
  return [others[0], others[1]];
}

function buildCandidate(rng: Rng): IdentifyHypotenuseParams {
  const rightAngleVertex = pick(rng, VERTICES);
  const template = pick(rng, ["from-right-angle", "from-hypotenuse-side"] as const);
  return { template, rightAngleVertex };
}

function validateParams(params: IdentifyHypotenuseParams): string[] {
  const issues: string[] = [];
  if (!VERTICES.includes(params.rightAngleVertex)) issues.push("rightAngleVertex must be A, B or C");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const rightTriangleIdentifyHypotenuseFamily: ExerciseFamilyDefinition<IdentifyHypotenuseParams, CategoricalField> = {
  familyId: "right-triangle.identify-hypotenuse.v1",
  generatorVersion: "right-triangle-identify-hypotenuse-v1",
  supportedLessonCodes: ["HF-MAT-C-16-01"],
  requiredConcepts: ["hypotenuse-over-for-ret-vinkel"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IdentifyHypotenuseParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("right-triangle.identify-hypotenuse.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const claimed = answerKey.accepted[0];
    if (params.template === "from-right-angle") {
      const expected = params.rightAngleVertex.toLowerCase();
      if (claimed !== expected) return { ok: false, detail: `identify-hypotenuse (from-right-angle): expected "${expected}", got "${claimed}"` };
      return { ok: true };
    }
    const expected = params.rightAngleVertex;
    if (claimed !== expected) return { ok: false, detail: `identify-hypotenuse (from-hypotenuse-side): expected "${expected}", got "${claimed}"` };
    return { ok: true };
  },

  buildPromptDa(params) {
    if (params.template === "from-right-angle") {
      return `I en retvinklet trekant ABC er den rette vinkel ved ${params.rightAngleVertex}. Hvilken side (lille bogstav) er hypotenusen?`;
    }
    const [e1, e2] = hypotenuseEndpoints(params.rightAngleVertex);
    return `I en retvinklet trekant ABC er hypotenusen ${e1}${e2}. Hvilket hjørne (stort bogstav) har den rette vinkel?`;
  },

  buildAnswerKey(params): CategoricalField {
    if (params.template === "from-right-angle") return { kind: "categorical", accepted: [params.rightAngleVertex.toLowerCase()], caseInsensitive: true };
    return { kind: "categorical", accepted: [params.rightAngleVertex], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const [e1, e2] = hypotenuseEndpoints(params.rightAngleVertex);
    const lower = params.rightAngleVertex.toLowerCase();
    if (params.template === "from-right-angle") {
      return `Hypotenusen ligger over for den rette vinkel. Den rette vinkel er ved ${params.rightAngleVertex}, så hypotenusen er siden over for ${params.rightAngleVertex} — det er side ${lower} (=${e1}${e2}).`;
    }
    return `Hypotenusen ${e1}${e2} ligger over for det hjørne, der IKKE er et af dens egne endepunkter. Det eneste hjørne, der er tilbage, er ${params.rightAngleVertex} — det er derfor der, den rette vinkel ligger.`;
  },

  buildHintsDa(params) {
    if (params.template === "from-right-angle") return ["Hypotenusen ligger over for den rette vinkel — find siden med samme (lille) bogstav som den rette vinkels (store) bogstav."];
    return ["Den rette vinkel ligger ved det hjørne, hypotenusen IKKE rører."];
  },

  boundaryParams() {
    return [
      { template: "from-right-angle", rightAngleVertex: "C" },
      { template: "from-right-angle", rightAngleVertex: "A" },
      { template: "from-hypotenuse-side", rightAngleVertex: "B" },
    ];
  },
};
