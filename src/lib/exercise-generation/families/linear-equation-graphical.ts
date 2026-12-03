import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { intersectLines } from "@/components/math-board/graph-math";
import { verifyNumericExpressionValue } from "../quality/reference-checks";

/**
 * linear-equation.graphical-solve.v1 — HF-MAT-C-05-11 ("Grafisk
 * ligningsløsning"), the first family built on the shared graph engine
 * (`graph-math.ts`/`graph-helpers.ts`) and the lesson this session's
 * earlier passes repeatedly logged as deliberately deferred until that
 * engine existed.
 *
 * Scope, matching the lesson context's own `compatibleFamilyIds` entry
 * and its `excludedConcepts` ("hældning og skæring med akserne som
 * selvstændigt emne — kapitel 10"): this family only ever generates the
 * UNIQUE-intersection case (a1 != a2), since that's the one concrete,
 * closed-form, independently-gradable skill the lesson asks for
 * ("identificere skæringspunktet og aflæse løsningen som x-koordinaten").
 * The parallel (no-solution) and coincident (infinite-solutions) cases
 * are deliberately left to the teaching activity's own interactive
 * exploration (`graph-equation-explore.v1`) instead of forced into a
 * numeric answer key here — see the ledger for why.
 *
 * Generates the answer FIRST (the solutionX, an integer), then derives
 * b2 so line 2 passes through the same point as line 1 at that x —
 * guarantees an exact, non-approximated intersection every time, the
 * same discipline every other family in this codebase already follows.
 */

export type GraphicalSolveParams = { a1: number; b1: number; a2: number; b2: number; solutionX: number; solutionY: number };

const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): GraphicalSolveParams {
  let a1 = randInt(rng, -3, 3);
  if (a1 === 0) a1 = 2;
  let a2 = randInt(rng, -3, 3);
  if (a2 === a1) a2 = a1 + 1;
  const b1 = randInt(rng, -6, 6);
  const solutionX = randInt(rng, -5, 5);
  const solutionY = a1 * solutionX + b1;
  const b2 = solutionY - a2 * solutionX;
  return { a1, b1, a2, b2, solutionX, solutionY };
}

function validateParams(params: GraphicalSolveParams): string[] {
  const issues: string[] = [];
  if (params.a1 === params.a2) issues.push("a1 and a2 must differ — this family only generates the unique-intersection case");
  if (!Number.isInteger(params.solutionX)) issues.push("solutionX must be an integer (so it's readable off an integer grid)");
  const intersection = intersectLines(params.a1, params.b1, params.a2, params.b2);
  if (intersection.kind !== "unique") issues.push("the two lines must have exactly one intersection");
  if (intersection.kind === "unique" && (Math.abs(intersection.x - params.solutionX) > 1e-9 || Math.abs(intersection.y - params.solutionY) > 1e-9)) {
    issues.push("stored solutionX/solutionY must match the lines' real intersection exactly");
  }
  if (Math.abs(params.a1) > 5 || Math.abs(params.a2) > 5) issues.push("slopes kept small so the graph stays readable within a small viewBounds");
  return issues;
}

function lineLabel(a: number, b: number): string {
  if (b === 0) return `${a}x`;
  return b > 0 ? `${a}x + ${b}` : `${a}x − ${Math.abs(b)}`;
}

export const linearEquationGraphicalSolveFamily: ExerciseFamilyDefinition<GraphicalSolveParams, DecimalField> = {
  familyId: "linear-equation.graphical-solve.v1",
  generatorVersion: "linear-equation-graphical-v1",
  supportedLessonCodes: ["HF-MAT-C-05-11"],
  requiredConcepts: ["ligning-som-skaering-af-to-funktioner", "skaeringspunktets-x-koordinat-er-loesningen"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning", "mathematical_construction"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): GraphicalSolveParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("linear-equation.graphical-solve.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // The defining property of a solution — f(x) - g(x) = 0 at the claimed
  // x — checked directly, independent of `intersectLines` and of
  // `solutionY`'s own stored value.
  referenceCheck(params, answerKey) {
    const x = answerKey.expected;
    return verifyNumericExpressionValue(`(${params.a1}*${x}+${params.b1})-(${params.a2}*${x}+${params.b2})`, 0, 1e-9);
  },

  buildPromptDa(params) {
    return `Løs ligningen grafisk: ${lineLabel(params.a1, params.b1)} = ${lineLabel(params.a2, params.b2)}. Aflæs skæringspunktet mellem graferne for f(x) = ${lineLabel(params.a1, params.b1)} og g(x) = ${lineLabel(params.a2, params.b2)} på figuren, og skriv løsningen (x-værdien).`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: params.solutionX, decimalPlaces: 0, absoluteTolerance: 0 };
  },

  buildExplanationDa(params) {
    return `f(x) = ${lineLabel(params.a1, params.b1)} og g(x) = ${lineLabel(params.a2, params.b2)} skærer hinanden i punktet (${params.solutionX}, ${params.solutionY}). Løsningen på ligningen er skæringspunktets x-koordinat: x = ${params.solutionX}. Kontrol: f(${params.solutionX}) = ${params.solutionY} og g(${params.solutionX}) = ${params.solutionY} — samme værdi, så løsningen stemmer.`;
  },

  // "COMPLETE EDUCATIONAL REVIEWS AND RESUME PRODUCT DEVELOPMENT" directive,
  // Priority 1 review finding (corrected, not just flagged): the second
  // hint used to state `(${solutionX}, ${solutionY})` outright — the exact
  // numeric answer, not a pointer toward the method. A hint must point
  // toward HOW to read the figure, never hand over the facit itself.
  buildHintsDa() {
    return [
      "Find det punkt, hvor de to grafer skærer hinanden — det er der, de to funktioner har samme værdi.",
      "Aflæs skæringspunktets koordinater på figuren, men brug KUN x-koordinaten som løsning — y-koordinaten er bare funktionernes fælles værdi dér, ikke selve løsningen.",
    ];
  },

  // The lesson's own explicitly-warned-against mistake: reading off the
  // intersection's y-coordinate (the shared function VALUE there) instead
  // of its x-coordinate (the actual solution) — "y-koordinaten er blot
  // funktionernes fælles værdi dér, ikke selve løsningen." Only a real
  // misconception when x != y for this instance.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.solutionX === params.solutionY) return undefined;
    const num = typeof studentValue === "number" ? studentValue : parseFloat(String(studentValue).replace(",", "."));
    if (!Number.isFinite(num)) return undefined;
    if (Math.abs(num - params.solutionY) < 1e-9) {
      return `Det ligner, du har svaret med skæringspunktets y-værdi (${params.solutionY}) i stedet for x-værdien. Løsningen på ligningen er altid skæringspunktets x-koordinat — y er kun funktionernes fælles værdi dér.`;
    }
    return undefined;
  },
};
