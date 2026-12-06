import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-construction.svs-find-third-side.v1 — HF-MAT-C-18-04 ("To
 * sider og den mellemliggende vinkel – SVS"), also serves HF-MAT-C-18-11
 * ("Dokumentation af en geometrisk konstruktion") — the SAME skill
 * (given two sides and the angle BETWEEN them, find the third side),
 * just framed there as a write-up/documentation exercise rather than a
 * fresh concept; reusing this family rather than duplicating its
 * arithmetic under a second name.
 *
 * The TAUGHT method, matching the manuscript exactly, is construction:
 * place A, construct AB along a baseline, construct a ray from A at the
 * given included angle, mark C at distance AC along that ray, then
 * measure BC. Implemented here via coordinates (A=(0,0), B=(c,0),
 * C=(b·cos(A),b·sin(A))) rather than a bespoke draggable widget — the
 * same "manuscript-faithful equivalent of measuring in a dynamic
 * geometry program" precedent as `triangle-basics.median-length.v1`.
 *
 * `referenceCheck` deliberately uses the law-of-cosines formula
 * (c²=a²+b²−2ab·cos(C)) as its OWN independent derivation — genuinely
 * different code from the coordinate-placement arithmetic
 * `buildAnswerKey` uses, so a bug in either one would not "agree" with
 * itself. That formula is NEVER shown to the student (it is explicitly
 * out of HF Matematik C's own kernestof — confirmed via the official
 * HF Matematik B curriculum, which still only covers right-triangle
 * trigonometry; the law of cosines/sines is an A-niveau addition) — it
 * is used here purely as an internal correctness cross-check, not as
 * taught content.
 */

const ANGLE_OPTIONS_DEGREES = [30, 40, 45, 50, 60, 70, 75, 80, 90, 100, 110, 120] as const;

export type SvsFindThirdSideParams = { sideAB: number; sideAC: number; includedAngleDegrees: number };

function thirdSide(params: SvsFindThirdSideParams): number {
  const theta = (params.includedAngleDegrees * Math.PI) / 180;
  const cx = params.sideAC * Math.cos(theta);
  const cy = params.sideAC * Math.sin(theta);
  return Math.hypot(params.sideAB - cx, cy);
}

function buildCandidate(rng: Rng): SvsFindThirdSideParams {
  return {
    sideAB: randInt(rng, 4, 20),
    sideAC: randInt(rng, 4, 20),
    includedAngleDegrees: ANGLE_OPTIONS_DEGREES[randInt(rng, 0, ANGLE_OPTIONS_DEGREES.length - 1)],
  };
}

function validateParams(params: SvsFindThirdSideParams): string[] {
  const issues: string[] = [];
  if (!(params.sideAB > 0)) issues.push("sideAB must be positive");
  if (!(params.sideAC > 0)) issues.push("sideAC must be positive");
  if (!(params.includedAngleDegrees > 0 && params.includedAngleDegrees < 180)) issues.push("includedAngleDegrees must be strictly between 0 and 180");
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleConstructionSvsFindThirdSideFamily: ExerciseFamilyDefinition<SvsFindThirdSideParams, DecimalField> = {
  familyId: "triangle-construction.svs-find-third-side.v1",
  generatorVersion: "triangle-construction-svs-find-third-side-v1",
  supportedLessonCodes: ["HF-MAT-C-18-04", "HF-MAT-C-18-11"],
  requiredConcepts: ["svs-mellemliggende-vinkel", "svs-konstruktion-straale-og-cirkel"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice", "mathematical_reasoning"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): SvsFindThirdSideParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-construction.svs-find-third-side.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const theta = (params.includedAngleDegrees * Math.PI) / 180;
    const expected = Math.sqrt(params.sideAB ** 2 + params.sideAC ** 2 - 2 * params.sideAB * params.sideAC * Math.cos(theta));
    return verifyByRecomputation(answerKey.expected, expected, 0.01, "triangle-construction.svs-find-third-side.v1");
  },

  buildPromptDa(params) {
    return `En trekant ABC skal konstrueres med AB=${formatNumberDa(params.sideAB)} cm, AC=${formatNumberDa(params.sideAC)} cm, og vinkel A (mellem AB og AC) på ${params.includedAngleDegrees}°. Konstruér trekanten, og find længden af den tredje side BC. (afrund til 2 decimaler)`;
  },

  buildAnswerKey(params): DecimalField {
    return { kind: "decimal", expected: Math.round(thirdSide(params) * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const raw = thirdSide(params);
    const roundedValue = Math.round(raw * 100) / 100;
    const result = formatNumberDa(roundedValue);
    // "=" when rounding to 2 decimals doesn't actually change the exact
    // value (e.g. includedAngleDegrees=90 with a Pythagorean-triple pair
    // of sides makes BC an exact integer via Pythagoras), "≈" otherwise
    // — a plain integer check would miss an exact-but-fractional result.
    const sign = Math.abs(raw - roundedValue) < 1e-9 ? "=" : "≈";
    return (
      `Konstruér AB med længden ${formatNumberDa(params.sideAB)} cm som grundlinje. Konstruér en stråle fra A, der danner ${params.includedAngleDegrees}° med AB — det er den mellemliggende vinkel, fordi den ligger mellem de to kendte sider AB og AC. ` +
      `Konstruér en cirkel med centrum A og radius ${formatNumberDa(params.sideAC)}; skæringspunktet mellem cirklen og strålen er C. Forbind B og C. Måleværktøjet viser BC ${sign} ${result} cm.`
    );
  },

  buildHintsDa() {
    return [
      "Den mellemliggende vinkel er den, der ligger mellem de to kendte sider — her AB og AC.",
      "Konstruér strålen ved den mellemliggende vinkel først, og brug derefter en cirkel med radius AC til at finde C på strålen.",
    ];
  },

  boundaryParams() {
    return [
      { sideAB: 8, sideAC: 5, includedAngleDegrees: 60 }, // manuscript's own example: BC≈7
      { sideAB: 6, sideAC: 4, includedAngleDegrees: 50 }, // 18-01's own sketch example
      { sideAB: 7, sideAC: 6, includedAngleDegrees: 50 }, // 18-11's own documentation example: BC≈5,57
    ];
  },
};
