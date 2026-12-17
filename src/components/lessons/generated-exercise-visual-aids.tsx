import { GraphicalEquationBoard } from "@/components/lessons/GraphicalEquationBoard";
import { SingleFunctionGraphBoard } from "@/components/lessons/SingleFunctionGraphBoard";
import { NumberLineDiagram } from "@/components/lessons/NumberLineDiagram";
import { UnitCircleDiagram } from "@/components/lessons/UnitCircleDiagram";
import { StatisticalChartBoard } from "@/components/lessons/StatisticalChartBoard";
import { FractionBarDiagram } from "@/components/lessons/FractionBarDiagram";
import type { GraphicalSolveParams } from "@/lib/exercise-generation/families/linear-equation-graphical";
import { formatExpandedForm, type PowerMeaningParams } from "@/lib/exercise-generation/families/power-meaning";
import type { NumberLineParams } from "@/lib/exercise-generation/families/number-line-integer";
import type { BoxplotReadParams } from "@/lib/exercise-generation/families/statistics-boxplot-read-and-interpret";
import type { BoxplotCompareParams } from "@/lib/exercise-generation/families/statistics-boxplot-compare-two";
import type { HistogramReadParams } from "@/lib/exercise-generation/families/grouped-stats-histogram-read";
import type { SumkurveInterpolateParams } from "@/lib/exercise-generation/families/grouped-stats-sumkurve-interpolate";
import type { BarChartReadParams } from "@/lib/exercise-generation/families/statistics-bar-chart-read";
import type { ChartTypeClassifyParams } from "@/lib/exercise-generation/families/statistics-chart-type-classify";
import type { StatisticalClaimParams } from "@/lib/exercise-generation/families/statistics-claim-evaluate";

/**
 * Engineering-efficiency-and-architecture-correction directive §1: ONE
 * shared familyId -> visual-aid dispatch, used by every dynamically-
 * generated exercise widget that can show one, instead of each widget
 * growing (or re-implementing) its own copy. Extracted from what used to
 * be GeneratedNumericExercise's own private `NumericVisualAid` — that
 * component's own design rationale still applies here unchanged: most
 * families sharing a plain-answer widget are a bare "type one number"
 * task BY DESIGN (the manuscript itself asks for direct computation,
 * nothing to visualize), so this returns `null` for any familyId without
 * a genuinely concrete, lesson-defining visual to show — never a
 * decorative placeholder. Extend this switch only once a family has a
 * real visual worth showing, not speculatively.
 *
 * `revealMovement` only matters to the number-line case (see
 * NumberLineDiagram's own doc comment on the answer-leak it prevents);
 * every other branch ignores it.
 */
export function getGeneratedExerciseVisualAid(familyId: string, params: unknown, revealMovement: boolean) {
  if (familyId === "fraction-meaning.identify-part.v1" || familyId === "fraction-meaning.complement.v1") {
    // Both families already state the fraction/marked-count numerically in
    // the prompt text — this just reinforces it visually, never reveals
    // anything beyond what the text already gives (complement.v1's answer
    // is the denominator minus this shaded count, never shown as a number
    // here).
    const p = params as { numerator: number; denominator: number };
    return <FractionBarDiagram denominator={p.denominator} shaded={p.numerator} />;
  }
  if (familyId === "number-line.integer-arithmetic.v1") {
    return <NumberLineDiagram params={params as NumberLineParams} revealMovement={revealMovement} />;
  }
  if (familyId === "power-meaning.evaluate.v1") {
    const p = params as PowerMeaningParams;
    return (
      <p className="rounded-xl border border-neutral-200 p-4 text-center font-mono text-base text-neutral-700 dark:border-neutral-800 dark:text-neutral-300">
        {formatExpandedForm(p)}
      </p>
    );
  }
  if (familyId === "linear-equation.graphical-solve.v1") {
    return <GraphicalEquationBoard params={params as GraphicalSolveParams} />;
  }
  if (familyId === "function-graph.read-value.v1" || familyId === "function-graph.find-input.v1" || familyId === "linear-function.read-graph.v1") {
    // Required, not optional, for these: the prompt itself gives no
    // forskrift at all ("på figuren ser du grafen for f") — the graph IS
    // the only source of the answer.
    const p = params as { a: number; b: number };
    return <SingleFunctionGraphBoard a={p.a} b={p.b} />;
  }
  if (familyId === "function-graph.intercepts.v1") {
    // Here the forskrift IS also stated in the prompt text, so this is a
    // reinforcing visual, not the only path to the answer — still built
    // from the exact same real params, never a generic placeholder.
    const p = params as { a: number; b: number };
    return <SingleFunctionGraphBoard a={p.a} b={p.b} />;
  }
  if (familyId === "unit-circle.point-coordinates.v1") {
    const p = params as { angleDegrees: number };
    return <UnitCircleDiagram angleDegrees={p.angleDegrees} highlight="point" />;
  }
  if (familyId === "unit-circle.read-cosine.v1") {
    const p = params as { angleDegrees: number };
    return <UnitCircleDiagram angleDegrees={p.angleDegrees} highlight="cosine" />;
  }
  if (familyId === "unit-circle.read-sine.v1") {
    const p = params as { angleDegrees: number };
    return <UnitCircleDiagram angleDegrees={p.angleDegrees} highlight="sine" />;
  }
  if (familyId === "unit-circle.tangent-ratio.v1") {
    const p = params as { angleDegrees: number };
    return <UnitCircleDiagram angleDegrees={p.angleDegrees} highlight="tangent" />;
  }
  if (familyId === "statistics-boxplot.read-and-interpret.v1") {
    const p = params as BoxplotReadParams;
    return <StatisticalChartBoard spec={{ kind: "boxplot", summary: { min: p.min, q1: p.q1, median: p.median, q3: p.q3, max: p.max }, xLabel: "Rejsetid (minutter)" }} ariaLabel="Boksplot" />;
  }
  if (familyId === "statistics-boxplot.compare-two.v1") {
    const p = params as BoxplotCompareParams;
    return <StatisticalChartBoard spec={{ kind: "boxplot-compare", summaries: [p.a, p.b], labels: ["A", "B"], xLabel: "Rejsetid (minutter)" }} ariaLabel="To boksplot til sammenligning" />;
  }
  if (familyId === "grouped-stats.histogram-read.v1") {
    const p = params as HistogramReadParams;
    return <StatisticalChartBoard spec={{ kind: "histogram", data: { boundaries: p.boundaries, frequencies: p.frequencies }, xLabel: "Rejsetid (minutter)" }} ariaLabel="Histogram" />;
  }
  if (familyId === "grouped-stats.sumkurve-interpolate.v1") {
    const p = params as SumkurveInterpolateParams;
    return <StatisticalChartBoard spec={{ kind: "sumkurve", data: { boundaries: p.boundaries, cumulativePercents: p.cumulativePercents }, xLabel: "Rejsetid (minutter)" }} ariaLabel="Sumkurve" />;
  }
  if (familyId === "statistics-bar-chart.read.v1") {
    const p = params as BarChartReadParams;
    return <StatisticalChartBoard spec={{ kind: "bar", data: { categories: p.categories, heights: p.heights }, xLabel: "Antal cykler", yLabel: "Antal husstande" }} ariaLabel="Søjlediagram" />;
  }
  if (familyId === "statistics-chart-type.classify.v1") {
    const p = params as ChartTypeClassifyParams;
    if (p.chartKind === "bar") {
      return <StatisticalChartBoard spec={{ kind: "bar", data: { categories: p.categories, heights: p.heights }, xLabel: "Kategori", yLabel: "Antal" }} ariaLabel="Diagram" />;
    }
    return <StatisticalChartBoard spec={{ kind: "histogram", data: { boundaries: p.boundaries, frequencies: p.frequencies }, xLabel: "Interval" }} ariaLabel="Diagram" />;
  }
  if (familyId === "statistics-claim-evaluate.v1") {
    const p = params as StatisticalClaimParams;
    let running = 0;
    const cumulativePercents = [0, ...p.frequenciesPercent.map((f) => (running += f))];
    return (
      <div className="flex flex-col gap-4">
        <StatisticalChartBoard spec={{ kind: "histogram", data: { boundaries: p.boundaries, frequencies: p.frequenciesPercent }, xLabel: "Interval" }} ariaLabel="Histogram" />
        <StatisticalChartBoard spec={{ kind: "sumkurve", data: { boundaries: p.boundaries, cumulativePercents }, xLabel: "Interval" }} ariaLabel="Sumkurve" />
      </div>
    );
  }
  return null;
}
