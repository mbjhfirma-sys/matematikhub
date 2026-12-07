import { randInt, type Rng } from "../rng";
import type { ExerciseFamilyDefinition, ExerciseLessonContext } from "../types";
import type { AnswerField } from "@/lib/curriculum-pipeline/answer-kinds";
import { verifyByRecomputation } from "../quality/reference-checks";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * grouped-stats.interval-basics.v1 — serves HF-MAT-C-20-02
 * ("Intervaller og intervalbredde") and HF-MAT-C-20-06
 * ("Intervalmidtpunkt"). Three templates, all about a SINGLE interval
 * (or, for membership, a small set of consecutive intervals): the
 * width (upper−lower), the midpoint ((lower+upper)/2), and which
 * interval a given value belongs to under the manuscript's own
 * left-closed, right-open convention ([a;b[ — a included, b excluded).
 */

const ASK_FOR_VALUES = ["bredde", "midtpunkt", "hvilket-interval"] as const;
type AskFor = (typeof ASK_FOR_VALUES)[number];

type WidthOrMidpoint = { askFor: "bredde" | "midtpunkt"; lower: number; upper: number };
type Membership = { askFor: "hvilket-interval"; boundaries: number[]; value: number };
export type IntervalBasicsParams = WidthOrMidpoint | Membership;

function intervalIndexFor(boundaries: number[], value: number): number {
  // Left-closed, right-open: [boundaries[i], boundaries[i+1][.
  for (let i = 0; i < boundaries.length - 1; i++) {
    if (value >= boundaries[i] && value < boundaries[i + 1]) return i;
  }
  return -1;
}

function buildCandidate(rng: Rng, askForWeights: Partial<Record<AskFor, number>>): IntervalBasicsParams {
  const weighted = ASK_FOR_VALUES.filter((a) => (askForWeights[a] ?? 1) > 0);
  const totalWeight = weighted.reduce((sum, a) => sum + (askForWeights[a] ?? 1), 0);
  let r = rng() * totalWeight;
  let askFor: AskFor = weighted[0];
  for (const a of weighted) {
    r -= askForWeights[a] ?? 1;
    if (r <= 0) {
      askFor = a;
      break;
    }
  }

  if (askFor === "hvilket-interval") {
    const start = randInt(rng, 0, 20);
    const width = randInt(rng, 5, 15);
    const count = randInt(rng, 3, 5);
    const boundaries = Array.from({ length: count + 1 }, (_, i) => start + i * width);
    const intervalIndex = randInt(rng, 0, count - 1);
    // A value strictly inside the chosen interval — never exactly on a
    // boundary, which is deliberately covered by `boundaryParams`
    // instead (the manuscript's own "20.0 belongs to the NEXT interval"
    // point), not by random generation.
    const value = boundaries[intervalIndex] + randInt(rng, 1, width - 1);
    return { askFor: "hvilket-interval", boundaries, value };
  }

  const lower = randInt(rng, 0, 50);
  const upper = lower + randInt(rng, 2, 30);
  return { askFor, lower, upper };
}

function validateParams(params: IntervalBasicsParams): string[] {
  const issues: string[] = [];
  if (params.askFor === "hvilket-interval") {
    for (let i = 1; i < params.boundaries.length; i++) {
      if (params.boundaries[i] <= params.boundaries[i - 1]) issues.push("boundaries must be strictly increasing");
    }
    if (intervalIndexFor(params.boundaries, params.value) === -1) issues.push("value must fall inside one of the given intervals");
    return issues;
  }
  if (!(params.upper > params.lower)) issues.push("upper must be strictly greater than lower");
  return issues;
}

const ASK_FOR_WEIGHTS_BY_LESSON: Record<string, Partial<Record<AskFor, number>>> = {
  "HF-MAT-C-20-02": { bredde: 3, "hvilket-interval": 3, midtpunkt: 0.3 },
  "HF-MAT-C-20-06": { midtpunkt: 5, bredde: 0.3, "hvilket-interval": 0.3 },
};

const MAX_GENERATION_ATTEMPTS = 20;

export const groupedStatsIntervalBasicsFamily: ExerciseFamilyDefinition<IntervalBasicsParams, AnswerField> = {
  familyId: "grouped-stats.interval-basics.v1",
  generatorVersion: "grouped-stats-interval-basics-v1",
  supportedLessonCodes: ["HF-MAT-C-20-02", "HF-MAT-C-20-06"],
  requiredConcepts: ["intervalbredde", "intervalmidtpunkt", "venstrelukket-hoejreaaben-interval"],
  initialStage: "answer",
  pedagogicalPurpose: ["independent_practice"],

  generateParams(rng: Rng, context: ExerciseLessonContext): IntervalBasicsParams {
    const weights = ASK_FOR_WEIGHTS_BY_LESSON[context.catalogueCode] ?? {};
    for (let attempt = 0; attempt < MAX_GENERATION_ATTEMPTS; attempt++) {
      const candidate = buildCandidate(rng, weights);
      if (validateParams(candidate).length === 0) return candidate;
    }
    throw new Error("grouped-stats.interval-basics.v1: exhausted generation attempts without a valid instance");
  },

  validateParams,

  referenceCheck(params, answerKey) {
    if (params.askFor === "hvilket-interval") {
      // Independent recomputation via a fresh linear scan, not a call
      // to this file's own `intervalIndexFor`.
      let expectedIndex = -1;
      for (let i = 0; i < params.boundaries.length - 1; i++) {
        if (params.value >= params.boundaries[i] && params.value < params.boundaries[i + 1]) {
          expectedIndex = i;
          break;
        }
      }
      const expected = expectedIndex === -1 ? null : `${params.boundaries[expectedIndex]}-${params.boundaries[expectedIndex + 1]}`;
      const claimed = (answerKey as { kind: "categorical"; accepted: string[] }).accepted[0];
      return claimed === expected ? { ok: true } : { ok: false, detail: `interval-basics: independently recomputed "${expected}", but the answer key claims "${claimed}"` };
    }
    const expected = params.askFor === "bredde" ? params.upper - params.lower : (params.lower + params.upper) / 2;
    return verifyByRecomputation((answerKey as { kind: "decimal"; expected: number }).expected, expected, 0.01, "grouped-stats.interval-basics.v1");
  },

  buildPromptDa(params) {
    if (params.askFor === "hvilket-interval") {
      const intervalsText = params.boundaries.slice(0, -1).map((b, i) => `[${formatNumberDa(b)};${formatNumberDa(params.boundaries[i + 1])}[`).join(", ");
      return `Et datasæt er inddelt i intervallerne ${intervalsText} (venstre grænse med, højre grænse ikke med). Hvilket interval hører værdien ${formatNumberDa(params.value)} til? (svar som "a-b", fx "10-20")`;
    }
    if (params.askFor === "bredde") return `Et interval går fra ${formatNumberDa(params.lower)} til ${formatNumberDa(params.upper)}. Find intervalbredden.`;
    return `Et interval går fra ${formatNumberDa(params.lower)} til ${formatNumberDa(params.upper)}. Find intervalmidtpunktet.`;
  },

  buildAnswerKey(params): AnswerField {
    if (params.askFor === "hvilket-interval") {
      const idx = intervalIndexFor(params.boundaries, params.value);
      return { kind: "categorical", accepted: [`${params.boundaries[idx]}-${params.boundaries[idx + 1]}`], caseInsensitive: true };
    }
    const raw = params.askFor === "bredde" ? params.upper - params.lower : (params.lower + params.upper) / 2;
    return { kind: "decimal", expected: raw, decimalPlaces: 1, absoluteTolerance: 0.1 };
  },

  buildExplanationDa(params) {
    if (params.askFor === "hvilket-interval") {
      const idx = intervalIndexFor(params.boundaries, params.value);
      return `${formatNumberDa(params.value)} er mindst ${formatNumberDa(params.boundaries[idx])} (venstre grænse med) og mindre end ${formatNumberDa(params.boundaries[idx + 1])} (højre grænse ikke med), så værdien hører til intervallet ${formatNumberDa(params.boundaries[idx])}-${formatNumberDa(params.boundaries[idx + 1])}.`;
    }
    if (params.askFor === "bredde") return `Intervalbredde = øvre grænse − nedre grænse = ${formatNumberDa(params.upper)} − ${formatNumberDa(params.lower)} = ${formatNumberDa(params.upper - params.lower)}.`;
    return `Intervalmidtpunkt = (nedre grænse + øvre grænse) / 2 = (${formatNumberDa(params.lower)}+${formatNumberDa(params.upper)})/2 = ${formatNumberDa((params.lower + params.upper) / 2)}.`;
  },

  buildHintsDa(params) {
    if (params.askFor === "hvilket-interval") return ["Husk konventionen: venstre grænse ER med i intervallet, højre grænse er IKKE med."];
    if (params.askFor === "bredde") return ["Intervalbredden er øvre grænse minus nedre grænse."];
    return ["Intervalmidtpunktet er gennemsnittet af de to grænser — eller nedre grænse plus halvdelen af intervalbredden."];
  },

  boundaryParams() {
    return [
      { askFor: "bredde", lower: 10, upper: 25 }, // manuscript 20-02: bredde=15
      { askFor: "midtpunkt", lower: 20, upper: 30 }, // manuscript 20-06: midtpunkt=25
      { askFor: "hvilket-interval", boundaries: [0, 10, 20, 30], value: 20 }, // manuscript's own "20 belongs to [20;30[" boundary case
      { askFor: "hvilket-interval", boundaries: [0, 10, 20, 30], value: 7 }, // clearly inside [0;10[
    ];
  },
};
