import { pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * trigonometry.identify-sides.v1 — HF-MAT-C-17-02 ("Hosliggende og
 * modstående katete"). Pure side-naming, no ratio/computation at all —
 * matches the manuscript's own scope exactly (excludedConcepts explicitly
 * rules out any trig-function computation for this lesson). Mirrors
 * `right-triangle.identify-hypotenuse.v1`'s shape (a `CategoricalField`
 * of one accepted lowercase letter, same "numeric" widget, same text-
 * input interaction) rather than inventing a new one.
 */

const VERTICES = ["A", "B", "C"] as const;
type Vertex = (typeof VERTICES)[number];
type AskingFor = "opposite" | "adjacent" | "hypotenuse";

export type IdentifySidesParams = { rightAngleVertex: Vertex; chosenVertex: Vertex; askingFor: AskingFor };

function otherAcuteVertex(rightAngleVertex: Vertex, chosenVertex: Vertex): Vertex {
  return VERTICES.find((v) => v !== rightAngleVertex && v !== chosenVertex)!;
}

/** Side opposite vertex V is conventionally named lowercase(V) — the
 * manuscript's own worked example confirms this directly ("modstående=a"
 * for vertex A, "modstående=b" for vertex B). */
function expectedLetter(params: IdentifySidesParams): string {
  if (params.askingFor === "hypotenuse") return params.rightAngleVertex.toLowerCase();
  if (params.askingFor === "opposite") return params.chosenVertex.toLowerCase();
  return otherAcuteVertex(params.rightAngleVertex, params.chosenVertex).toLowerCase();
}

function buildCandidate(rng: Rng): IdentifySidesParams {
  const rightAngleVertex = pick(rng, VERTICES);
  const remaining = VERTICES.filter((v) => v !== rightAngleVertex);
  const chosenVertex = pick(rng, remaining);
  const askingFor = pick(rng, ["opposite", "adjacent", "hypotenuse"] as const);
  return { rightAngleVertex, chosenVertex, askingFor };
}

function validateParams(params: IdentifySidesParams): string[] {
  const issues: string[] = [];
  if (params.rightAngleVertex === params.chosenVertex) issues.push("chosenVertex must be an acute vertex, distinct from rightAngleVertex");
  if (!VERTICES.includes(params.rightAngleVertex) || !VERTICES.includes(params.chosenVertex)) issues.push("both vertices must be A, B or C");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const trigonometryIdentifySidesFamily: ExerciseFamilyDefinition<IdentifySidesParams, CategoricalField> = {
  familyId: "trigonometry.identify-sides.v1",
  generatorVersion: "trigonometry-identify-sides-v1",
  supportedLessonCodes: ["HF-MAT-C-17-02"],
  requiredConcepts: ["modstaaende-og-hosliggende-katete-afhaenger-af-valgt-vinkel"],
  initialStage: "answer",
  pedagogicalPurpose: ["guided_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): IdentifySidesParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("trigonometry.identify-sides.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Recomputed from the geometric definitions directly (which vertex is
    // NOT one of the right angle's two endpoints) rather than calling
    // expectedLetter/otherAcuteVertex again, so a bug shared by both
    // would still be caught.
    const claimed = answerKey.accepted[0];
    const sideOppositeVertex = (v: Vertex) => v.toLowerCase();
    let expected: string;
    if (params.askingFor === "hypotenuse") {
      expected = sideOppositeVertex(params.rightAngleVertex);
    } else if (params.askingFor === "opposite") {
      expected = sideOppositeVertex(params.chosenVertex);
    } else {
      const theThirdVertex = VERTICES.filter((v) => v !== params.rightAngleVertex && v !== params.chosenVertex)[0];
      expected = sideOppositeVertex(theThirdVertex);
    }
    if (claimed !== expected) return { ok: false, detail: `identify-sides: expected "${expected}", got "${claimed}"` };
    return { ok: true };
  },

  buildPromptDa(params) {
    const label = { opposite: "den modstående katete", adjacent: "den hosliggende katete", hypotenuse: "hypotenusen" }[params.askingFor];
    return `I en retvinklet trekant ABC er den rette vinkel ved ${params.rightAngleVertex}. Du arbejder med den spidse vinkel ved ${params.chosenVertex}. Hvilken side (lille bogstav) er ${label} i forhold til denne vinkel?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [expectedLetter(params)], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const letter = expectedLetter(params);
    if (params.askingFor === "hypotenuse") {
      return `Hypotenusen ligger altid over for den rette vinkel (ved ${params.rightAngleVertex}), så den er side ${letter} — uanset hvilken spids vinkel man arbejder med.`;
    }
    if (params.askingFor === "opposite") {
      return `Den modstående katete i forhold til vinkel ${params.chosenVertex} er den side, der ligger over for dette hjørne — altså side ${letter}.`;
    }
    const other = otherAcuteVertex(params.rightAngleVertex, params.chosenVertex);
    return `Den hosliggende katete i forhold til vinkel ${params.chosenVertex} er den katete, der møder dette hjørne uden at være hypotenusen — det er siden over for ${other}, altså side ${letter}.`;
  },

  buildHintsDa(params) {
    return [`Hypotenusen er altid siden over for den rette vinkel (ved ${params.rightAngleVertex}) — find den først, så er de to andre sider kateterne.`];
  },

  boundaryParams() {
    return [
      { rightAngleVertex: "C", chosenVertex: "A", askingFor: "opposite" }, // manuscript's own trekant ABC, ret vinkel ved C
      { rightAngleVertex: "C", chosenVertex: "B", askingFor: "adjacent" },
      { rightAngleVertex: "C", chosenVertex: "A", askingFor: "hypotenuse" },
    ];
  },
};
