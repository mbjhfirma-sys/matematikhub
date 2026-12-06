import { randInt, pick, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-construction.ssv-count-triangles.v1 — HF-MAT-C-18-07 ("To
 * sider og en ikke-mellemliggende vinkel – SSV"). The manuscript's own
 * named point: unlike every other congruence case in this chapter, SSV
 * can give ZERO, ONE or TWO valid triangles for the same data — this
 * family grades exactly that classification, matching the manuscript's
 * own ray-and-circle argument: h = AB·sin(A) is the perpendicular
 * distance from B to the ray at angle A; comparing the known side BC
 * against h and against AB determines the count.
 *
 * `buildCandidate` deliberately keeps RANDOM generation at least 0.5
 * away from BOTH boundaries (BC=h and BC=AB) so every randomly
 * generated instance has an unambiguous classification. The exact
 * tangent case (BC=h, one right-angled triangle) is itself a perfectly
 * valid, well-defined instance — `validateParams` does not reject it —
 * and is covered by `boundaryParams` instead (same "valid boundary
 * instances must still pass validateParams" fix applied to
 * `triangle-construction.sss-feasibility.v1`).
 */

const ANGLE_OPTIONS_DEGREES = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70] as const;

export type SsvCountTrianglesParams = { sideAB: number; angleADegrees: number; sideBC: number };

function perpendicularDistance(params: SsvCountTrianglesParams): number {
  return params.sideAB * Math.sin((params.angleADegrees * Math.PI) / 180);
}

function countTriangles(params: SsvCountTrianglesParams): 0 | 1 | 2 {
  const h = perpendicularDistance(params);
  if (params.sideBC < h) return 0;
  if (params.sideBC >= params.sideAB) return 1;
  if (params.sideBC > h) return 2;
  return 1; // sideBC essentially equals h (tangent) — only reached via boundaryParams
}

function buildCandidate(rng: Rng): SsvCountTrianglesParams {
  const angleADegrees = pick(rng, ANGLE_OPTIONS_DEGREES);
  const sideAB = randInt(rng, 12, 24);
  const h = sideAB * Math.sin((angleADegrees * Math.PI) / 180);

  const category = pick(rng, ["none", "two", "one-exceeds"] as const);
  if (category === "none") {
    const ceilBelowH = Math.floor(h - 0.6);
    const sideBC = Math.max(1, Math.min(ceilBelowH, randInt(rng, 1, Math.max(1, ceilBelowH))));
    return { sideAB, angleADegrees, sideBC };
  }
  if (category === "one-exceeds") {
    const sideBC = sideAB + randInt(rng, 1, 6);
    return { sideAB, angleADegrees, sideBC };
  }
  // "two": requires a clear gap between h and sideAB — skip (regenerate
  // via validateParams's rejection) when the chosen angle leaves no room.
  const lowerBound = Math.ceil(h + 0.6);
  const upperBound = Math.floor(sideAB - 0.6);
  if (lowerBound > upperBound) return { sideAB, angleADegrees, sideBC: sideAB + 1 }; // falls back to a valid "one-exceeds" instance instead
  const sideBC = randInt(rng, lowerBound, upperBound);
  return { sideAB, angleADegrees, sideBC };
}

function validateParams(params: SsvCountTrianglesParams): string[] {
  const issues: string[] = [];
  if (!(params.sideAB > 0)) issues.push("sideAB must be positive");
  if (!(params.sideBC > 0)) issues.push("sideBC must be positive");
  if (!(params.angleADegrees > 0 && params.angleADegrees < 90)) issues.push("angleADegrees must be strictly between 0 and 90");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleConstructionSsvCountTrianglesFamily: ExerciseFamilyDefinition<SsvCountTrianglesParams, CategoricalField> = {
  familyId: "triangle-construction.ssv-count-triangles.v1",
  generatorVersion: "triangle-construction-ssv-count-triangles-v1",
  supportedLessonCodes: ["HF-MAT-C-18-07"],
  requiredConcepts: ["ssv-ikke-entydig", "straale-og-cirkel-skaering"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SsvCountTrianglesParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-construction.ssv-count-triangles.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    // Independent recomputation of h via raw Math.sin (not reusing
    // `perpendicularDistance`/`countTriangles` by name — same function
    // bodies would trivially "agree" with themselves; the point here is
    // to re-derive the classification logic itself, catching a mistake
    // in the >= / > boundary handling specifically).
    const theta = (params.angleADegrees * Math.PI) / 180;
    const h = params.sideAB * Math.sin(theta);
    let expected: string;
    if (params.sideBC < h) expected = "0";
    else if (params.sideBC > params.sideAB) expected = "1";
    else if (params.sideBC > h && params.sideBC < params.sideAB) expected = "2";
    else expected = "1";
    const claimed = answerKey.accepted[0];
    if (claimed !== expected) {
      return { ok: false, detail: `ssv-count-triangles: independent recomputation gives "${expected}" triangle(s), but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    return `En trekant ABC har AB=${formatNumberDa(params.sideAB)} cm, vinkel A=${params.angleADegrees}°, og BC=${formatNumberDa(params.sideBC)} cm (vinklen ligger IKKE mellem de to kendte sider). Hvor mange forskellige trekanter opfylder disse betingelser — 0, 1 eller 2? Svar med tallet.`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [String(countTriangles(params))], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const h = perpendicularDistance(params);
    const hRoundedValue = Math.round(h * 100) / 100;
    const hRounded = formatNumberDa(hRoundedValue);
    const count = countTriangles(params);
    // "=" when rounding to 2 decimals doesn't actually change the exact
    // value (e.g. angleADegrees=30 gives sin(30°)=0,5 exactly, so
    // h=AB·0,5 is always exact — whole number or a clean .5 — never a
    // genuine rounding); "≈" otherwise. A plain integer check alone
    // would miss the exact-but-fractional case (e.g. h=7,5), unlike the
    // narrower checks used elsewhere in this chapter where the exact
    // value is always a whole number by construction.
    const hSign = Math.abs(h - hRoundedValue) < 1e-9 ? "=" : "≈";
    const base = `Den vinkelrette afstand fra B til strålen fra A er h = AB·sin(A) = ${formatNumberDa(params.sideAB)}·sin(${params.angleADegrees}°) ${hSign} ${hRounded} cm.`;
    if (count === 0) {
      return `${base} BC=${formatNumberDa(params.sideBC)} cm er MINDRE end h, så cirklen med centrum B og radius BC når slet ikke hen til strålen — der findes ${count} trekant(er).`;
    }
    if (count === 2) {
      return `${base} BC=${formatNumberDa(params.sideBC)} cm ligger MELLEM h og AB, så cirklen skærer strålen i to punkter, der begge giver en gyldig trekant — der findes ${count} trekant(er).`;
    }
    return `${base} BC=${formatNumberDa(params.sideBC)} cm er MINDST lige så stor som AB, så kun ét af cirklens skæringspunkter med strålen ligger i den rigtige retning fra A — der findes ${count} trekant.`;
  },

  buildHintsDa() {
    return [
      "Beregn først h = AB·sin(A) — den vinkelrette afstand fra B til strålen.",
      "Sammenlign BC med h og med AB: BC<h giver 0, h<BC<AB giver 2, BC≥AB giver 1.",
    ];
  },

  boundaryParams() {
    return [
      { sideAB: 8, angleADegrees: 30, sideBC: 3 }, // BC<h=4 → 0 triangles
      { sideAB: 8, angleADegrees: 30, sideBC: 4 }, // BC=h exactly → 1 triangle (tangent, right angle at C)
      { sideAB: 8, angleADegrees: 30, sideBC: 5 }, // manuscript's own example: h<BC<AB → 2 triangles
      { sideAB: 8, angleADegrees: 30, sideBC: 9 }, // BC>AB → 1 triangle
    ];
  },
};
