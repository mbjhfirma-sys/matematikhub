import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition } from "../types";
import type { DecimalField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";

/**
 * golden-ratio.v1 — HF-MAT-C-24-05 ("Det gyldne snit"). A genuinely new
 * skill: solving the defining equation of the golden ratio,
 * (x+k)/x = x/k, for the long part x given the short part k — the
 * manuscript's own worked example is exactly the k=1 case (x≈1,618);
 * this family generalizes k to any positive length while keeping the
 * same underlying algebra (x²−kx−k²=0, positive root x=k·(1+√5)/2).
 */

export type GoldenRatioParams = { k: number };

const PHI = (1 + Math.sqrt(5)) / 2;
const MAX_GENERATION_ATTEMPTS = 20;

function buildCandidate(rng: Rng): GoldenRatioParams {
  return { k: randInt(rng, 1, 20) };
}

function validateParams(params: GoldenRatioParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.k) || params.k <= 0) issues.push("k must be a positive integer");
  return issues;
}

export const goldenRatioFamily: ExerciseFamilyDefinition<GoldenRatioParams, DecimalField> = {
  familyId: "golden-ratio.v1",
  generatorVersion: "golden-ratio-v1",
  supportedLessonCodes: ["HF-MAT-C-24-05"],
  requiredConcepts: ["gyldne-snit-definition", "andengradsligning-positiv-rod"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng): GoldenRatioParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("golden-ratio.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  // A genuine "plug it back in" check: verifies the STORED answer x
  // actually satisfies the defining equation (x+k)/x = x/k, rather than
  // re-deriving x via the same quadratic-formula computation a second
  // time — it never needs to know φ at all.
  referenceCheck(params, answerKey) {
    const x = answerKey.expected;
    const lhs = (x + params.k) / x;
    const rhs = x / params.k;
    return verifyByRecomputation(rhs, lhs, 0.01, "golden-ratio.v1 (plug back into the defining ratio equation)");
  },

  buildPromptDa(params) {
    return `Et linjestykke er delt i en lang del x og en kort del på ${params.k}. Forholdet mellem hele linjestykket og den lange del er det samme som forholdet mellem den lange og den korte del: (x+${params.k})/x = x/${params.k}. Løs ligningen for x (det gyldne snit), og angiv svaret med 2 decimaler.`;
  },

  buildAnswerKey(params): DecimalField {
    const x = params.k * PHI;
    return { kind: "decimal", expected: Math.round(x * 100) / 100, decimalPlaces: 2, absoluteTolerance: 0.02 };
  },

  buildExplanationDa(params) {
    const x = params.k * PHI;
    const xStr = x.toFixed(2).replace(".", ",");
    return `Vi ganger begge sider med x: x+${params.k} = x²/${params.k}, altså x² = ${params.k}x + ${params.k}². Det er en andengradsligning. Den positive løsning er x = ${params.k}·(1+√5)/2 ≈ ${xStr}. Tjek: (${xStr}+${params.k})/${xStr} ≈ ${xStr}/${params.k} ≈ 1,618 — det gyldne snit.`;
  },

  buildHintsDa() {
    return ["Gang begge sider med x, og omskriv til en andengradsligning. Brug kun den POSITIVE løsning, fordi x er en længde."];
  },

  boundaryParams() {
    return [
      { k: 1 }, // manuscript's own primary case: x≈1,618
      { k: 2 },
      { k: 5 },
    ];
  },
};
