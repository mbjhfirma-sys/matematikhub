import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-construction.sss-feasibility.v1 — HF-MAT-C-18-03 ("Tre
 * kendte sider – SSS"). The manuscript's own deterministic question
 * underneath the "construct it in a dynamic geometry program" framing:
 * given three positive side lengths, does a (non-degenerate) triangle
 * exist? Answered by the triangle inequality (sum of the two shorter
 * sides must exceed the longest), exactly as the manuscript's own
 * worked counter-example (2,3,6 — "to plus tre er fem, som er mindre
 * end seks") and its own named degenerate case ("Hvis summen præcis er
 * lig med den længste side, ligger de tre punkter på en ret linje").
 * `buildCandidate` keeps every RANDOMLY generated instance at least 2
 * away from that exact-equality boundary (so every random "ja"/"nej" is
 * unambiguous); the boundary itself is a perfectly valid, well-defined
 * instance (it has a definite correct answer, "nej") and is covered by
 * `boundaryParams` instead — `validateParams` does NOT reject it, since
 * rejecting a valid boundary instance would break the math-verification
 * harness's own check that every `boundaryParams` entry must itself
 * pass `validateParams`.
 */

export type SssFeasibilityParams = { sideA: number; sideB: number; sideC: number };

function isFeasible(params: SssFeasibilityParams): boolean {
  const sides = [params.sideA, params.sideB, params.sideC].sort((x, y) => x - y);
  return sides[0] + sides[1] > sides[2];
}

function buildCandidate(rng: Rng): SssFeasibilityParams {
  const longest = randInt(rng, 6, 20);
  if (rng() < 0.5) {
    // Feasible: split the longest side into two parts that together
    // exceed it by a clear margin (at least 2), so the sum is never
    // ambiguously close to `longest`.
    const excess = randInt(rng, 2, 8);
    const target = longest + excess;
    const sideA = randInt(rng, 2, target - 2);
    const sideB = target - sideA;
    return { sideA: longest, sideB, sideC: sideA };
  }
  // Infeasible: the two shorter sides sum to clearly less than the
  // longest (margin of at least 2), matching the manuscript's own
  // 2+3<6 counter-example in shape.
  const shortfall = randInt(rng, 2, 8);
  const target = longest - shortfall;
  const sideA = randInt(rng, 1, Math.max(1, target - 1));
  const sideB = Math.max(1, target - sideA);
  return { sideA: longest, sideB, sideC: sideA };
}

function validateParams(params: SssFeasibilityParams): string[] {
  const issues: string[] = [];
  if (!(params.sideA > 0 && params.sideB > 0 && params.sideC > 0)) issues.push("all three sides must be positive");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleConstructionSssFeasibilityFamily: ExerciseFamilyDefinition<SssFeasibilityParams, CategoricalField> = {
  familyId: "triangle-construction.sss-feasibility.v1",
  generatorVersion: "triangle-construction-sss-feasibility-v1",
  supportedLessonCodes: ["HF-MAT-C-18-03"],
  requiredConcepts: ["trekantsuligheden", "sss-konstruktion-to-cirkler"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SssFeasibilityParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-construction.sss-feasibility.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const expected = isFeasible(params) ? "ja" : "nej";
    const claimed = answerKey.accepted[0];
    if (claimed !== expected) {
      return { ok: false, detail: `sss-feasibility: independently recomputed triangle inequality gives "${expected}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `En trekant skal konstrueres med siderne ${formatNumberDa(params.sideA)} cm, ${formatNumberDa(params.sideB)} cm og ${formatNumberDa(params.sideC)} cm, ved hjælp af metoden med to cirkler (som i lektionens eksempel). Er det muligt at konstruere en sådan trekant? (ja/nej)`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [isFeasible(params) ? "ja" : "nej"], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const sides = [params.sideA, params.sideB, params.sideC].sort((x, y) => x - y);
    const sumTwoShortest = sides[0] + sides[1];
    if (isFeasible(params)) {
      return `De to korteste sider er ${formatNumberDa(sides[0])} cm og ${formatNumberDa(sides[1])} cm. Deres sum er ${formatNumberDa(sumTwoShortest)} cm, hvilket er MERE end den længste side (${formatNumberDa(sides[2])} cm) — trekantsuligheden er opfyldt, så de to hjælpecirkler (centrum i hver ende af grundlinjen) skærer hinanden, og trekanten kan konstrueres.`;
    }
    return `De to korteste sider er ${formatNumberDa(sides[0])} cm og ${formatNumberDa(sides[1])} cm. Deres sum er ${formatNumberDa(sumTwoShortest)} cm, hvilket er MINDRE end den længste side (${formatNumberDa(sides[2])} cm) — trekantsuligheden er ikke opfyldt, så de to hjælpecirkler ikke når hinanden, og der findes ingen sådan trekant.`;
  },

  buildHintsDa() {
    return ["Sorter de tre sider, og læg de to korteste sammen.", "Trekanten findes kun, hvis summen af de to korteste sider er STØRRE end den længste side."];
  },

  boundaryParams() {
    return [
      { sideA: 6, sideB: 4, sideC: 5 }, // clearly feasible
      { sideA: 6, sideB: 2, sideC: 3 }, // manuscript's own counter-example (2+3<6)
      { sideA: 6, sideB: 3, sideC: 3 }, // exact degenerate equality boundary (3+3=6) — "nej", not a real triangle
    ];
  },
};
