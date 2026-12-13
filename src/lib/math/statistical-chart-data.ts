/**
 * Shared statistical chart data model and geometry — the one source of
 * truth both `StatisticalChartBoard` (the shared rendering component) and
 * every family whose visual it serves draw from, instead of each chart
 * type growing its own ad-hoc coordinate math. Pure data in, pure
 * coordinates out — no JSXGraph/DOM dependency here (that lives in the
 * rendering component, which this module is deliberately free of so it
 * stays unit-testable without a browser).
 */

export type FiveNumberSummary = { min: number; q1: number; median: number; q3: number; max: number };
export type HistogramIntervals = { boundaries: number[]; frequencies: number[] };
export type CumulativeCurve = { boundaries: number[]; cumulativePercents: number[] };
export type DiscreteBars = { categories: number[]; heights: number[] };

export type StatisticalChartSpec =
  | { kind: "boxplot"; summary: FiveNumberSummary; xLabel: string }
  | { kind: "boxplot-compare"; summaries: [FiveNumberSummary, FiveNumberSummary]; labels: [string, string]; xLabel: string }
  | { kind: "histogram"; data: HistogramIntervals; xLabel: string }
  | { kind: "sumkurve"; data: CumulativeCurve; xLabel: string }
  // A bar chart's categories are discrete observation values (HF-MAT-C-19-06's
  // own "særskilte værdier"), so unlike histogram/sumkurve there is no single
  // universal y-axis quantity — the manuscript counts households, pets,
  // or a frequency percent depending on the instance — so `yLabel` is a
  // required field here, not derived inside `StatisticalChartBoard` the
  // way the other three kinds' y-axis label is.
  | { kind: "bar"; data: DiscreteBars; xLabel: string; yLabel: string };

function assertFinite(values: number[], label: string): void {
  if (!values.every((v) => Number.isFinite(v))) {
    throw new Error(`${label}: every value must be finite, got ${JSON.stringify(values)}`);
  }
}

export type BoxplotGeometry = {
  whiskerLeft: [number, number];
  whiskerRight: [number, number];
  box: [number, number];
  median: number;
};

/** Maps a five-number summary to the coordinates a box-and-whisker glyph
 * needs. Throws rather than silently drawing a nonsensical box — a family
 * already validates ordering before generation, but this layer doesn't
 * trust that silently (master prompt: "deliver a controlled error, never a
 * knowingly invalid instance"). */
export function boxplotGeometry(summary: FiveNumberSummary): BoxplotGeometry {
  const { min, q1, median, q3, max } = summary;
  assertFinite([min, q1, median, q3, max], "boxplotGeometry");
  if (!(min <= q1 && q1 <= median && median <= q3 && q3 <= max)) {
    throw new Error(`boxplotGeometry: summary is not ordered min<=q1<=median<=q3<=max: ${JSON.stringify(summary)}`);
  }
  return {
    whiskerLeft: [min, q1],
    whiskerRight: [q3, max],
    box: [q1, q3],
    median,
  };
}

export type HistogramBar = { x0: number; x1: number; density: number; frequency: number };

const EQUAL_WIDTH_TOLERANCE = 1e-9;

/** Whether every interval has the same width, within floating tolerance.
 * Every live family today generates equal-width intervals, and the
 * manuscript calls an equal-width bar's height a frequency PERCENT, not a
 * density — `StatisticalChartBoard` uses this to pick which number a bar's
 * height actually renders. */
export function histogramHeightMode(data: HistogramIntervals): "frequency" | "density" {
  const { boundaries } = data;
  const widths = boundaries.slice(1).map((b, i) => b - boundaries[i]);
  const firstWidth = widths[0];
  return widths.every((w) => Math.abs(w - firstWidth) < EQUAL_WIDTH_TOLERANCE) ? "frequency" : "density";
}

/** One bar per interval, with both the raw frequency and the frequency
 * DENSITY (frequency / width) available — density keeps area proportional
 * to frequency even when interval widths differ (the correct statistical
 * convention), but for the equal-width case every live family uses today,
 * the manuscript's own convention is to render the raw frequency (percent)
 * directly; see `histogramHeightMode`. */
export function histogramBars(data: HistogramIntervals): HistogramBar[] {
  const { boundaries, frequencies } = data;
  assertFinite(boundaries, "histogramBars boundaries");
  assertFinite(frequencies, "histogramBars frequencies");
  if (frequencies.length !== boundaries.length - 1) {
    throw new Error(`histogramBars: frequencies must have exactly one entry per interval (boundaries.length - 1), got ${frequencies.length} frequencies and ${boundaries.length} boundaries`);
  }
  if (frequencies.some((f) => f < 0)) {
    throw new Error(`histogramBars: frequencies must be non-negative, got ${JSON.stringify(frequencies)}`);
  }
  return frequencies.map((freq, i) => {
    const x0 = boundaries[i];
    const x1 = boundaries[i + 1];
    const width = x1 - x0;
    if (width <= 0) {
      throw new Error(`histogramBars: boundaries must be strictly increasing, got width ${width} at index ${i}: ${JSON.stringify(boundaries)}`);
    }
    return { x0, x1, density: freq / width, frequency: freq };
  });
}

/** Boundary/cumulative-percent pairs in input order. Throws if the curve
 * isn't nondecreasing — a cumulative-frequency curve that dips is not a
 * valid sumkurve, and silently plotting it would misrepresent the data. */
export function cumulativeCurvePoints(data: CumulativeCurve): Array<[number, number]> {
  const { boundaries, cumulativePercents } = data;
  assertFinite(boundaries, "cumulativeCurvePoints boundaries");
  assertFinite(cumulativePercents, "cumulativeCurvePoints cumulativePercents");
  if (boundaries.length !== cumulativePercents.length) {
    throw new Error(`cumulativeCurvePoints: boundaries and cumulativePercents must have the same length, got ${boundaries.length} and ${cumulativePercents.length}`);
  }
  if (cumulativePercents.some((p) => p < 0 || p > 100)) {
    throw new Error(`cumulativeCurvePoints: cumulativePercents must lie within [0, 100], got ${JSON.stringify(cumulativePercents)}`);
  }
  for (let i = 1; i < cumulativePercents.length; i++) {
    if (cumulativePercents[i] < cumulativePercents[i - 1]) {
      throw new Error(`cumulativeCurvePoints: cumulativePercents must be nondecreasing: ${JSON.stringify(cumulativePercents)}`);
    }
  }
  return boundaries.map((b, i) => [b, cumulativePercents[i]]);
}

/** One bar per discrete category — no derived geometry beyond validation
 * (unlike histogram/sumkurve, a bar's height IS the given value, there is
 * nothing to compute). Throws on a malformed instance, same discipline as
 * every other chart-data function in this module. */
export function discreteBars(data: DiscreteBars): Array<{ category: number; height: number }> {
  const { categories, heights } = data;
  assertFinite(categories, "discreteBars categories");
  assertFinite(heights, "discreteBars heights");
  if (categories.length !== heights.length) {
    throw new Error(`discreteBars: categories and heights must have the same length, got ${categories.length} and ${heights.length}`);
  }
  if (categories.length === 0) {
    throw new Error("discreteBars: at least one category is required");
  }
  if (heights.some((h) => h < 0)) {
    throw new Error(`discreteBars: heights must be non-negative, got ${JSON.stringify(heights)}`);
  }
  if (new Set(categories).size !== categories.length) {
    throw new Error(`discreteBars: categories must be distinct, got ${JSON.stringify(categories)}`);
  }
  return categories.map((category, i) => ({ category, height: heights[i] }));
}

const MIN_SPAN = 1;

function padSpan(min: number, max: number, marginFraction: number): [number, number] {
  const span = max - min;
  if (span <= 0) return [min - MIN_SPAN, max + MIN_SPAN];
  const margin = Math.max(span * marginFraction, MIN_SPAN * 0.1);
  return [min - margin, max + margin];
}

/** JSXGraph/`MathBoard`-ordered `[xMin, xMax, yMin, yMax]` view bounds for
 * a chart spec, with enough margin that the chart never touches the
 * board's edge and never collapses to a zero-width/height box on
 * degenerate (all-equal, single-point) data. */
export function chartViewBounds(spec: StatisticalChartSpec): [number, number, number, number] {
  if (spec.kind === "boxplot" || spec.kind === "boxplot-compare") {
    const summaries = spec.kind === "boxplot" ? [spec.summary] : spec.summaries;
    const min = Math.min(...summaries.map((s) => s.min));
    const max = Math.max(...summaries.map((s) => s.max));
    const [xMin, xMax] = padSpan(min, max, 0.1);
    return [xMin, xMax, -1, spec.kind === "boxplot-compare" ? 3 : 1];
  }
  if (spec.kind === "histogram") {
    const { boundaries } = spec.data;
    const bars = histogramBars(spec.data);
    const mode = histogramHeightMode(spec.data);
    const maxHeight = Math.max(...bars.map((b) => (mode === "frequency" ? b.frequency : b.density)), 0);
    const [xMin, xMax] = padSpan(boundaries[0], boundaries[boundaries.length - 1], 0.05);
    return [xMin, xMax, 0, Math.max(maxHeight * 1.2, MIN_SPAN)];
  }
  if (spec.kind === "bar") {
    const bars = discreteBars(spec.data);
    const maxHeight = Math.max(...bars.map((b) => b.height), 0);
    const [xMin, xMax] = padSpan(Math.min(...bars.map((b) => b.category)), Math.max(...bars.map((b) => b.category)), 0.2);
    return [xMin, xMax, 0, Math.max(maxHeight * 1.2, MIN_SPAN)];
  }
  // sumkurve
  const { boundaries } = spec.data;
  const [xMin, xMax] = padSpan(boundaries[0], boundaries[boundaries.length - 1], 0.05);
  return [xMin, xMax, 0, 110];
}
