import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import {
  questionVersions,
  type LinearEquationGeneratorConfig,
  type ExpressionSimplifyGeneratorConfig,
  type TangentLineGeneratorConfig,
  type ModellingTaskGeneratorConfig,
  type EquationTransformConfig,
  type EquationTransformAnswerKey,
  type ExpressionSimplifyConfig,
  type ExpressionSimplifyAnswerKey,
  type TangentLineConfig,
  type TangentLineAnswerKey,
  type ModellingTaskConfig,
  type ModellingTaskAnswerKey,
} from "@/lib/db/schema";
import { getDifficultyBand, type DifficultyBand } from "./difficulty";

// Safety valve against runaway growth, not a targeted budget — tunable.
export const MAX_GENERATED_PER_TEMPLATE = 50;

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

// Danish typographic minus for text a student reads; the machine form below
// keeps a bare "-" since that IS the operator compute-engine parses.
function displayTerm(value: number, unit: string): string {
  return value >= 0 ? `+ ${value}${unit}` : `− ${Math.abs(value)}${unit}`;
}
function machineTerm(value: number, unit: string): string {
  return value >= 0 ? `+${value}${unit}` : `${value}${unit}`;
}

/**
 * a is picked first, then a target integer solution, then the remaining
 * coefficients are derived so that solution is exact by construction — no
 * search, no rejection, at every band. The band controls the equation's
 * *shape* (how many transformations are needed to isolate x), not just its
 * numbers — a 1.g/C and a 3.g/A student practising the same skill get
 * genuinely different-complexity questions, not just different numbers in
 * the same template. See difficulty.ts for how a student's band is derived.
 * Exported for direct unit testing — see tests/generate.test.ts — since it's
 * a pure function despite living alongside the DB-touching generateInstance.
 */
export function generateLinearEquation(gen: LinearEquationGeneratorConfig, band: DifficultyBand = "foundation") {
  let a = randInt(gen.aRange[0], gen.aRange[1]);
  if (a === 0) a = 1;
  const solutionX = randInt(gen.solutionRange[0], gen.solutionRange[1]);

  if (band === "advanced") {
    // ax + q = rx + s — x on both sides. r must differ from a or the x-terms
    // cancel into a non-equation-in-x; s is derived so x=solutionX holds.
    let r = randInt(gen.aRange[0], gen.aRange[1]);
    if (r === 0 || r === a) r = a + (a > 0 ? 1 : -1);
    const q = randInt(-9, 9);
    const s = q + (a - r) * solutionX;

    return {
      promptDa: `Løs ligningen: ${a}x ${displayTerm(q, "")} = ${r}x ${displayTerm(s, "")}`,
      config: {
        initialEquation: `${a}x${machineTerm(q, "")}=${r}x${machineTerm(s, "")}`,
      } satisfies EquationTransformConfig,
      answerKey: { solutionX } satisfies EquationTransformAnswerKey,
    };
  }

  if (band === "core") {
    // a(x + d) = c — needs a distribution or a division-first step before
    // the foundation shape's single subtract-then-divide.
    let d = randInt(-9, 9);
    if (d === 0) d = 1;
    const c = a * (solutionX + d);

    return {
      promptDa: `Løs ligningen: ${a}(x ${displayTerm(d, "")}) = ${c}`,
      config: { initialEquation: `${a}(x${machineTerm(d, "")})=${c}` } satisfies EquationTransformConfig,
      answerKey: { solutionX } satisfies EquationTransformAnswerKey,
    };
  }

  // foundation: ax + b = c
  const b = randInt(-9, 9);
  const c = a * solutionX + b;
  const promptDa =
    b === 0
      ? `Løs ligningen: ${a}x = ${c}`
      : `Løs ligningen: ${a}x ${displayTerm(b, "")} = ${c}`;
  const initialEquation = b === 0 ? `${a}x=${c}` : `${a}x${machineTerm(b, "")}=${c}`;

  return {
    promptDa,
    config: { initialEquation } satisfies EquationTransformConfig,
    answerKey: { solutionX } satisfies EquationTransformAnswerKey,
  };
}

/**
 * outer(x + inner) [+ extra*x | (+|−) extra(x + inner2)], mirroring A02's
 * own hand-authored phrasing — foundation keeps its single loose x-term,
 * core adds a second bracket to expand, advanced subtracts a second bracket
 * (distributing a negative sign through a whole group is a common real
 * mistake, and a genuinely harder skill than either addition case).
 * Resamples to avoid the x-terms cancelling entirely. Exported for direct
 * unit testing — see tests/generate.test.ts.
 */
export function generateExpressionSimplify(
  gen: ExpressionSimplifyGeneratorConfig,
  band: DifficultyBand = "foundation",
) {
  let outer = randInt(gen.outerRange[0], gen.outerRange[1]);
  if (outer === 0) outer = 2;
  let inner = randInt(gen.innerRange[0], gen.innerRange[1]);
  if (inner === 0) inner = 1;

  if (band === "core" || band === "advanced") {
    const subtract = band === "advanced";
    let extra = randInt(gen.extraRange[0], gen.extraRange[1]);
    if (extra === 0) extra = 2;
    let inner2 = randInt(gen.innerRange[0], gen.innerRange[1]);
    if (inner2 === 0) inner2 = 1;

    const cancels = () => (subtract ? outer - extra === 0 : outer + extra === 0);
    for (let guard = 0; cancels() && guard < 20; guard++) {
      extra = randInt(gen.extraRange[0], gen.extraRange[1]) || 2;
    }
    if (cancels()) extra = outer + (subtract ? -1 : 1);

    const targetCoefX = subtract ? outer - extra : outer + extra;
    const targetConst = subtract ? outer * inner - extra * inner2 : outer * inner + extra * inner2;
    const targetSimplifiedLatex =
      targetConst === 0 ? `${targetCoefX}x` : `${targetCoefX}x${targetConst > 0 ? `+${targetConst}` : targetConst}`;

    return {
      promptDa: `Reducer udtrykket: ${outer}(x ${displayTerm(inner, "")}) ${subtract ? "−" : "+"} ${extra}(x ${displayTerm(inner2, "")})`,
      config: {} satisfies ExpressionSimplifyConfig,
      answerKey: { targetSimplifiedLatex } satisfies ExpressionSimplifyAnswerKey,
    };
  }

  // foundation: outer(x + inner) + extra*x
  let extra = randInt(gen.extraRange[0], gen.extraRange[1]);
  for (let guard = 0; (extra === 0 || outer + extra === 0) && guard < 20; guard++) {
    extra = randInt(gen.extraRange[0], gen.extraRange[1]);
  }
  if (extra === 0 || outer + extra === 0) extra = 1;

  const promptDa = `Reducer udtrykket: ${outer}(x ${displayTerm(inner, "")}) ${
    extra > 0 ? `+ ${extra}x` : `− ${Math.abs(extra)}x`
  }`;

  const targetCoefX = outer + extra;
  const targetConst = outer * inner;
  const targetSimplifiedLatex =
    targetConst === 0 ? `${targetCoefX}x` : `${targetCoefX}x${targetConst > 0 ? `+${targetConst}` : targetConst}`;

  return {
    promptDa,
    config: {} satisfies ExpressionSimplifyConfig,
    answerKey: { targetSimplifiedLatex } satisfies ExpressionSimplifyAnswerKey,
  };
}

function pickNonZero(range: [number, number]): number {
  for (let guard = 0; guard < 30; guard++) {
    const v = randInt(range[0], range[1]);
    if (v !== 0) return v;
  }
  return range[1] !== 0 ? range[1] : range[0] !== 0 ? range[0] : 1;
}

// f(x) = ax² + bx + c, in Danish exam phrasing — leading term drops its
// coefficient when ±1 (an "1x²" would never appear in authored material),
// and a zero b or c term is omitted entirely rather than shown as "+ 0x".
function formatQuadraticDa(a: number, b: number, c: number): string {
  const leadTerm = a === 1 ? "x²" : a === -1 ? "−x²" : `${a}x²`;
  const bTerm = b === 0 ? "" : ` ${displayTerm(b, "x")}`;
  const cTerm = c === 0 ? "" : ` ${displayTerm(c, "")}`;
  return `${leadTerm}${bTerm}${cTerm}`;
}

/**
 * f(x) = ax² + bx + c with a tangent requested at x₀ — all four values are
 * picked as plain integers (not solved-backwards like the linear-equation
 * generator) since a quadratic's derivative is itself always a clean
 * integer expression, so the tangent's slope/intercept come out exact by
 * construction without needing one. Band only restricts how `a` is drawn
 * (trivial ±1 at foundation, the configured range in full at advanced) —
 * same "shape gets harder, not just numbers" idea as generateLinearEquation
 * and generateExpressionSimplify use. Exported for direct unit testing —
 * see tests/generate.test.ts.
 */
export function generateTangentLine(gen: TangentLineGeneratorConfig, band: DifficultyBand = "foundation") {
  const a =
    band === "foundation"
      ? (Math.random() < 0.5 ? 1 : -1)
      : band === "core"
        ? pickNonZero([Math.max(gen.aRange[0], -2), Math.min(gen.aRange[1], 2)])
        : pickNonZero(gen.aRange);

  const b = randInt(gen.bRange[0], gen.bRange[1]);
  const c = randInt(gen.cRange[0], gen.cRange[1]);

  // A horizontal tangent (slope 0, at the vertex) is a legitimate case
  // mathematically, but it doesn't fit this question's "y = ax + b" framing
  // — resample x₀ until the tangent actually has a slope, same guarded-
  // resample pattern generateExpressionSimplify uses to avoid cancellation.
  let x0 = randInt(gen.x0Range[0], gen.x0Range[1]);
  let slope = 2 * a * x0 + b;
  for (let guard = 0; slope === 0 && guard < 20; guard++) {
    x0 = randInt(gen.x0Range[0], gen.x0Range[1]);
    slope = 2 * a * x0 + b;
  }
  if (slope === 0) {
    x0 += 1;
    slope = 2 * a * x0 + b;
  }

  const y0 = a * x0 * x0 + b * x0 + c;
  const intercept = y0 - slope * x0;

  const promptDa = `Givet funktionen f(x) = ${formatQuadraticDa(a, b, c)}. Bestem en ligning for tangenten til grafen for f i røringspunktet P(x₀, f(x₀)), hvor x₀ = ${x0}.`;
  const targetSimplifiedLatex = intercept === 0 ? `${slope}x` : `${slope}x${intercept > 0 ? `+${intercept}` : intercept}`;

  return {
    promptDa,
    config: { a, b, c, x0 } satisfies TangentLineConfig,
    answerKey: { targetSimplifiedLatex } satisfies TangentLineAnswerKey,
  };
}

type ModellingScenario = { subjectDa: string; variableLabel: string; variableUnit: string };

// A handful of real scenario flavors mirroring the style the official
// vejledende enkeltopgaver actually use (population/membership counts,
// named subject, plain units) — see research_notes' delprøve-2 examples.
// Deliberately all "år" (years) as the period unit, matching the most
// common real-exam framing, to keep the generator's single period concept
// simple rather than also varying time units per scenario.
const MODELLING_SCENARIOS: ModellingScenario[] = [
  { subjectDa: "indbyggertallet i byen Nordby", variableLabel: "indbyggertal", variableUnit: "indbyggere" },
  { subjectDa: "medlemstallet i en lokal sportsklub", variableLabel: "medlemstal", variableUnit: "medlemmer" },
  { subjectDa: "antallet af abonnenter på en streamingtjeneste", variableLabel: "abonnenttal", variableUnit: "abonnenter" },
  { subjectDa: "bestanden af en fiskeart i en sø", variableLabel: "bestand", variableUnit: "individer" },
  { subjectDa: "værdien af en vintagebil", variableLabel: "værdi", variableUnit: "kr." },
];

function roundToNice(n: number): number {
  // Keeps start values looking like real reported figures (hundreds for
  // small counts, tens for larger ones) rather than an arbitrary integer.
  const step = n >= 1000 ? 50 : n >= 200 ? 10 : 5;
  return Math.round(n / step) * step;
}

/**
 * A genuine delprøve-2-style multi-part modelling task: a named real-world
 * scenario with two ALREADY-ROUNDED data points (the way real reported
 * figures look, never the generator's exact hidden parameters), asking the
 * student to determine the growth rate, predict a further value, and
 * classify growth vs. decline. The answer key is derived from the exact
 * same rounded data points the student sees — not from the generator's
 * original hidden rate — so a student working correctly from what's
 * actually shown always lands within grading tolerance (see
 * validateModellingTask). Exported for direct unit testing — see
 * tests/generate.test.ts.
 */
export function generateModellingTask(gen: ModellingTaskGeneratorConfig, band: DifficultyBand = "foundation") {
  const scenario = MODELLING_SCENARIOS[randInt(0, MODELLING_SCENARIOS.length - 1)];

  let ratePercent: number;
  if (band === "foundation") {
    // Simple, round, growth-only rates — easier to reason about than a
    // decline scenario or an odd percentage.
    ratePercent = [5, 10, 15, 20][randInt(0, 3)];
  } else {
    ratePercent = randInt(gen.ratePercentRange[0], gen.ratePercentRange[1]);
    if (Math.abs(ratePercent) < 3) ratePercent = ratePercent >= 0 ? 5 : -5;
  }

  const y0 = roundToNice(randInt(gen.startValueRange[0], gen.startValueRange[1]));
  const period = randInt(gen.periodRange[0], gen.periodRange[1]);
  const factor = 1 + ratePercent / 100;
  let y1 = Math.round(y0 * factor ** period);
  // Rounding a small y0/rate/period combination can collapse y1 back to
  // y0, which would make "determine the rate" trivially 0% — nudge it off
  // in the direction the scenario is actually going rather than silently
  // serving a degenerate question.
  if (y1 === y0) y1 = ratePercent >= 0 ? y0 + 1 : y0 - 1;

  // Rounded to the same one-decimal precision stored in the answer key
  // *before* it's used for the prediction — otherwise the stored
  // predictedValue (computed from the full-precision rate) and the stored
  // growthRatePercent (rounded) would quietly drift apart over a longer
  // prediction horizon, exactly the inconsistency a student correctly
  // working from the rounded rate they're graded against would hit.
  const derivedRate = Math.round((Math.pow(y1 / y0, 1 / period) - 1) * 1000) / 10;
  const predictionAhead = randInt(gen.predictionAheadRange[0], gen.predictionAheadRange[1]);
  const predictionX = period + predictionAhead;
  const predictedValue = Math.round(y0 * Math.pow(1 + derivedRate / 100, predictionX));
  const isGrowth = derivedRate > 0;

  const trendDa = isGrowth ? "vokset" : "faldet";
  const promptDa = `${scenario.subjectDa[0].toUpperCase()}${scenario.subjectDa.slice(1)} var i år 0 på ${y0} ${scenario.variableUnit}. ${period} år senere var ${scenario.variableLabel} ${trendDa} til ${y1} ${scenario.variableUnit}. Antag, at udviklingen kan beskrives med en eksponentiel model.`;

  return {
    promptDa,
    config: {
      scenarioDa: scenario.subjectDa,
      variableLabel: scenario.variableLabel,
      variableUnit: scenario.variableUnit,
      dataPoints: [
        { x: 0, y: y0 },
        { x: period, y: y1 },
      ],
      predictionX,
    } satisfies ModellingTaskConfig,
    answerKey: {
      growthRatePercent: derivedRate,
      predictedValue,
      isGrowth,
    } satisfies ModellingTaskAnswerKey,
  };
}

/** Inserts a fresh, normal, published question_version from a template row
 * — indistinguishable from a hand-authored one to the rest of the system
 * except for generatedFromTemplateId, kept for traceability. Scales the
 * generated question's complexity to the requesting student's difficulty
 * band (see difficulty.ts). */
export async function generateInstance(template: typeof questionVersions.$inferSelect, userId: string) {
  const gen = template.generatorConfig;
  if (!gen) throw new Error("Denne opgave er ikke en skabelon.");

  const band = await getDifficultyBand(userId);
  const built =
    gen.kind === "linear_equation"
      ? generateLinearEquation(gen, band)
      : gen.kind === "tangent_line"
        ? generateTangentLine(gen, band)
        : gen.kind === "modelling_task"
          ? generateModellingTask(gen, band)
          : generateExpressionSimplify(gen, band);

  const [inserted] = await db
    .insert(questionVersions)
    .values({
      skillId: template.skillId,
      promptDa: built.promptDa,
      activityType: template.activityType,
      config: built.config,
      answerKey: built.answerKey,
      status: "published",
      generatedFromTemplateId: template.id,
    })
    .returning();
  return inserted;
}

export async function countGeneratedInstances(templateId: string): Promise<number> {
  const rows = await db
    .select({ id: questionVersions.id })
    .from(questionVersions)
    .where(eq(questionVersions.generatedFromTemplateId, templateId));
  return rows.length;
}
