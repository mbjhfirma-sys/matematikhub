import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { CategoricalField } from "@/lib/curriculum-pipeline/answer-kinds";

/**
 * regression.classify-linear-or-exponential.v1 — HF-MAT-C-13-06 ("Valg
 * mellem lineær og eksponentiel model"). A `CategoricalField`
 * classification, the same answer kind `exponential-function.classify-
 * monotonicity.v1`/`linear-function.classify-monotonicity.v1` already
 * established, applied to a different judgment (which MODEL TYPE fits a
 * dataset's own pattern of differences/ratios, not a function's
 * monotonicity). `x` is always [0,1,2,3] (4 points, 3 gaps), matching
 * the manuscript's own convention.
 */

const MAX_GENERATION_ATTEMPTS = 20;

export type ClassifyLinearOrExponentialParams = { kind: "lineær" | "eksponentiel"; y0: number; diff: number; percent: number };

function buildYs(params: ClassifyLinearOrExponentialParams): [number, number, number, number] {
  if (params.kind === "lineær") {
    return [params.y0, params.y0 + params.diff, params.y0 + 2 * params.diff, params.y0 + 3 * params.diff];
  }
  const a = 1 + params.percent / 100;
  return [params.y0, Math.round(params.y0 * a), Math.round(params.y0 * Math.pow(a, 2)), Math.round(params.y0 * Math.pow(a, 3))];
}

function buildCandidate(rng: Rng): ClassifyLinearOrExponentialParams {
  const kind = rng() < 0.5 ? "lineær" : "eksponentiel";
  const y0 = randInt(rng, 50, 150);
  const diff = randInt(rng, 5, 30);
  const percent = randInt(rng, 5, 30);
  return { kind, y0, diff, percent };
}

// Independent classifier: compute the differences and the ratios
// between consecutive y-values, and check which one is (nearly)
// constant — a genuine second judgment, not a restatement of which
// branch buildYs itself took.
function independentClassification(ys: [number, number, number, number]): "lineær" | "eksponentiel" | "uncertain" {
  const diffs = [ys[1] - ys[0], ys[2] - ys[1], ys[3] - ys[2]];
  const ratios = [ys[1] / ys[0], ys[2] / ys[1], ys[3] / ys[2]];
  const diffSpread = Math.max(...diffs) - Math.min(...diffs);
  const ratioSpread = Math.max(...ratios) - Math.min(...ratios);
  const diffMean = diffs.reduce((s, d) => s + d, 0) / 3;
  const ratioMean = ratios.reduce((s, r) => s + r, 0) / 3;
  // Normalize each spread relative to its own mean, so a "nearly
  // constant" judgment is scale-independent.
  const diffRelSpread = diffMean !== 0 ? diffSpread / Math.abs(diffMean) : Infinity;
  const ratioRelSpread = ratioMean !== 0 ? ratioSpread / Math.abs(ratioMean) : Infinity;
  if (diffRelSpread < 0.1 && ratioRelSpread >= 0.1) return "lineær";
  if (ratioRelSpread < 0.1 && diffRelSpread >= 0.1) return "eksponentiel";
  return diffRelSpread < ratioRelSpread ? "lineær" : "eksponentiel";
}

function validateParams(params: ClassifyLinearOrExponentialParams): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(params.y0) || params.y0 <= 0) issues.push("y0 must be a positive integer");
  if (!Number.isInteger(params.diff) || params.diff <= 0) issues.push("diff must be a positive integer");
  if (!Number.isInteger(params.percent) || params.percent <= 0) issues.push("percent must be a positive integer");
  const ys = buildYs(params);
  if (independentClassification(ys) !== params.kind) issues.push(`generated data's own pattern (${independentClassification(ys)}) does not clearly match the claimed kind (${params.kind})`);
  return issues;
}

export const regressionClassifyLinearOrExponentialFamily: ExerciseFamilyDefinition<ClassifyLinearOrExponentialParams, CategoricalField> = {
  familyId: "regression.classify-linear-or-exponential.v1",
  generatorVersion: "regression-classify-linear-or-exponential-v1",
  supportedLessonCodes: ["HF-MAT-C-13-06"],
  requiredConcepts: ["konstant-difference-lineaer", "konstant-forhold-eksponentiel"],
  initialStage: "answer",
  pedagogicalPurpose: ["mathematical_reasoning", "independent_practice"],

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  generateParams(rng: Rng, context: ExerciseLessonContext): ClassifyLinearOrExponentialParams {
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("regression.classify-linear-or-exponential.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    const ys = buildYs(params);
    const recomputed = independentClassification(ys);
    const claimed = answerKey.accepted[0];
    if (recomputed !== claimed) return { ok: false, detail: `independently classifies data as "${recomputed}", but the answer key claims "${claimed}"` };
    return { ok: true };
  },

  buildPromptDa(params) {
    const ys = buildYs(params);
    return `En tabel viser udviklingen i uge 0-3:\nx:    0  |  1  |  2  |  3\ny:    ${ys.join("  |  ")}\n\nPasser en lineær eller en eksponentiel model bedst til denne udvikling?`;
  },

  buildAnswerKey(params): CategoricalField {
    return { kind: "categorical", accepted: [params.kind], caseInsensitive: true };
  },

  buildExplanationDa(params) {
    const ys = buildYs(params);
    const diffs = [ys[1] - ys[0], ys[2] - ys[1], ys[3] - ys[2]];
    if (params.kind === "lineær") {
      return `Differencerne mellem på hinanden følgende y-værdier er ${diffs.join(", ")} — de er konstante (alle ${params.diff}). Det passer til en LINEÆR model.`;
    }
    const ratios = [ys[1] / ys[0], ys[2] / ys[1], ys[3] / ys[2]].map((r) => r.toFixed(3).replace(".", ","));
    return `Differencerne ${diffs.join(", ")} er IKKE konstante. Forholdene mellem på hinanden følgende y-værdier er ${ratios.join(", ")} — nogenlunde konstante (≈${(1 + params.percent / 100).toFixed(2).replace(".", ",")}). Det passer til en EKSPONENTIEL model.`;
  },

  buildHintsDa() {
    return ["Beregn først differencerne mellem på hinanden følgende y-værdier. Er de IKKE nogenlunde konstante, beregn i stedet forholdene (kvotienterne) mellem dem."];
  },

  // A plausible specific slip: checking only the differences and
  // concluding "lineær" even when the data is really exponential (never
  // checking the ratios) — only reported when the data is genuinely
  // exponential.
  buildMisconceptionFeedbackDa(params, studentValue) {
    if (params.kind !== "eksponentiel" || typeof studentValue !== "string") return undefined;
    if (studentValue.trim().toLowerCase() === "lineær") {
      const ys = buildYs(params);
      const diffs = [ys[1] - ys[0], ys[2] - ys[1], ys[3] - ys[2]];
      return `Differencerne (${diffs.join(", ")}) er faktisk IKKE konstante her, selvom de kan se nogenlunde ens ud ved første øjekast — tjek i stedet FORHOLDENE mellem på hinanden følgende y-værdier.`;
    }
    return undefined;
  },

  boundaryParams() {
    return [
      { kind: "lineær", y0: 100, diff: 20, percent: 20 }, // manuscript's own produktion A: 100,120,140,160
      { kind: "eksponentiel", y0: 100, diff: 20, percent: 20 }, // manuscript's own produktion B: 100,120,144,173
    ];
  },
};
