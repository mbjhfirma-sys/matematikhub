import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * triangle-types.classify.v1 — HF-MAT-C-14-04 ("Forskellige typer
 * trekanter"). Two templates, directly mirroring the manuscript's own
 * explicit split ("du kan undersøge dens vinkler og dens sidelængder
 * hver for sig"): "by-angles" classifies retvinklet/spidsvinklet/
 * stumpvinklet from three given angles; "by-sides" classifies ligesidet/
 * ligebenet/"ingen af disse" from three given side lengths. Each
 * template only asks about ONE axis at a time, so the manuscript's own
 * "betegnelserne kan kombineres" (e.g. 45-45-90 is both retvinklet AND
 * ligebenet) never has to be graded as a compound answer.
 */

type ByAngles = { template: "by-angles"; angleA: number; angleB: number; angleC: number };
type BySides = { template: "by-sides"; sideA: number; sideB: number; sideC: number };
export type TriangleTypesParams = ByAngles | BySides;
export type AngleTypeClass = "retvinklet" | "spidsvinklet" | "stumpvinklet";
export type SideTypeClass = "ligesidet" | "ligebenet" | "ingen af disse";

export function classifyByAngles(a: number, b: number, c: number): AngleTypeClass {
  if (a === 90 || b === 90 || c === 90) return "retvinklet";
  if (a > 90 || b > 90 || c > 90) return "stumpvinklet";
  return "spidsvinklet";
}

export function classifyBySides(a: number, b: number, c: number): SideTypeClass {
  if (a === b && b === c) return "ligesidet";
  if (a === b || b === c || a === c) return "ligebenet";
  return "ingen af disse";
}

function isValidTriangleSides(a: number, b: number, c: number): boolean {
  const [s0, s1, s2] = [a, b, c].sort((x, y) => x - y);
  return s0 > 0 && s2 < s0 + s1;
}

function buildCandidateByAngles(rng: Rng): ByAngles {
  if (rng() < 1 / 3) {
    const other = randInt(rng, 1, 89);
    return { template: "by-angles", angleA: 90, angleB: other, angleC: 90 - other };
  }
  const a = randInt(rng, 5, 170);
  const bMax = Math.max(5, 175 - a);
  const b = randInt(rng, 5, bMax);
  const c = 180 - a - b;
  return { template: "by-angles", angleA: a, angleB: b, angleC: c };
}

function buildCandidateBySides(rng: Rng): BySides {
  const r = rng();
  if (r < 1 / 3) {
    const s = randInt(rng, 3, 15);
    return { template: "by-sides", sideA: s, sideB: s, sideC: s };
  }
  if (r < 2 / 3) {
    const s = randInt(rng, 3, 15);
    let c = randInt(rng, 1, 2 * s - 1);
    if (c === s) c = c + 1 <= 2 * s - 1 ? c + 1 : c - 1;
    return { template: "by-sides", sideA: s, sideB: s, sideC: c };
  }
  return { template: "by-sides", sideA: randInt(rng, 5, 15), sideB: randInt(rng, 5, 15), sideC: randInt(rng, 5, 15) };
}

function validateParams(params: TriangleTypesParams): string[] {
  const issues: string[] = [];
  if (params.template === "by-angles") {
    const { angleA, angleB, angleC } = params;
    if (!(angleA > 0 && angleB > 0 && angleC > 0)) issues.push("all three angles must be positive");
    if (angleA + angleB + angleC !== 180) issues.push(`angles must sum to exactly 180 (got ${angleA + angleB + angleC})`);
  } else {
    const { sideA, sideB, sideC } = params;
    if (!isValidTriangleSides(sideA, sideB, sideC)) issues.push(`sides ${sideA},${sideB},${sideC} do not satisfy the triangle inequality`);
  }
  return issues;
}

const MAX_GENERATION_ATTEMPTS = 20;

export const triangleTypesClassifyFamily: ExerciseFamilyDefinition<TriangleTypesParams, CategoricalField> = {
  familyId: "triangle-types.classify.v1",
  generatorVersion: "triangle-types-classify-v1",
  supportedLessonCodes: ["HF-MAT-C-14-04"],
  requiredConcepts: ["trekanttyper-efter-vinkler", "trekanttyper-efter-sidelaengder"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): TriangleTypesParams {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const _context = context;
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = rng() < 0.5 ? buildCandidateByAngles(rng) : buildCandidateBySides(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("triangle-types.classify.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const claimed = answerKey.accepted[0];
    const recomputed = params.template === "by-angles" ? classifyByAngles(params.angleA, params.angleB, params.angleC) : classifyBySides(params.sideA, params.sideB, params.sideC);
    if (recomputed !== claimed) {
      return { ok: false, detail: `triangle-types.classify (${params.template}): independently classifies as "${recomputed}", but the answer key claims "${claimed}"` };
    }
    return { ok: true };
  },

  buildPromptDa(params) {
    if (params.template === "by-angles") {
      return `En trekant har vinklerne ${params.angleA}°, ${params.angleB}° og ${params.angleC}°. Er trekanten retvinklet, spidsvinklet eller stumpvinklet?`;
    }
    return `En trekant har sidelængderne ${formatNumberDa(params.sideA)} cm, ${formatNumberDa(params.sideB)} cm og ${formatNumberDa(params.sideC)} cm. Er trekanten ligesidet, ligebenet, eller ingen af disse?`;
  },

  buildAnswerKey(params): CategoricalField {
    const value = params.template === "by-angles" ? classifyByAngles(params.angleA, params.angleB, params.angleC) : classifyBySides(params.sideA, params.sideB, params.sideC);
    return { kind: "categorical", accepted: [value], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    if (params.template === "by-angles") {
      const cls = classifyByAngles(params.angleA, params.angleB, params.angleC);
      if (cls === "retvinklet") return `En af vinklerne (${[params.angleA, params.angleB, params.angleC].find((v) => v === 90)}°) er præcis 90° — trekanten er retvinklet.`;
      if (cls === "stumpvinklet") {
        const stump = [params.angleA, params.angleB, params.angleC].find((v) => v > 90);
        return `En af vinklerne (${stump}°) er større end 90° — trekanten er stumpvinklet. Der kan højst være én stump vinkel, da to ville overstige 180° tilsammen.`;
      }
      return `Alle tre vinkler (${params.angleA}°, ${params.angleB}° og ${params.angleC}°) er mindre end 90° — trekanten er spidsvinklet.`;
    }
    const cls = classifyBySides(params.sideA, params.sideB, params.sideC);
    if (cls === "ligesidet") return `Alle tre sider er ${formatNumberDa(params.sideA)} cm — lige lange. Trekanten er ligesidet (og dermed også altid spidsvinklet, med alle vinkler på 60°).`;
    if (cls === "ligebenet") return `To af siderne har samme længde — trekanten er ligebenet. Vinklerne over for de to lige lange sider er også lige store.`;
    return `Alle tre sidelængder (${formatNumberDa(params.sideA)}, ${formatNumberDa(params.sideB)}, ${formatNumberDa(params.sideC)} cm) er forskellige — trekanten er hverken ligesidet eller ligebenet, altså "ingen af disse".`;
  },

  buildHintsDa(params) {
    if (params.template === "by-angles") return ["Sammenlign hver vinkel med 90°: er én af dem præcis 90° (retvinklet), er én større end 90° (stumpvinklet), eller er alle mindre (spidsvinklet)?"];
    return ["Sammenlign de tre sidelængder: er alle tre ens (ligesidet), er præcis to af dem ens (ligebenet), eller er alle tre forskellige (ingen af disse)?"];
  },

  boundaryParams() {
    return [
      { template: "by-angles", angleA: 90, angleB: 45, angleC: 45 },
      { template: "by-angles", angleA: 60, angleB: 60, angleC: 60 },
      { template: "by-angles", angleA: 100, angleB: 40, angleC: 40 },
      { template: "by-sides", sideA: 5, sideB: 5, sideC: 5 },
      { template: "by-sides", sideA: 5, sideB: 5, sideC: 6 },
      { template: "by-sides", sideA: 4, sideB: 5, sideC: 6 },
    ];
  },
};
