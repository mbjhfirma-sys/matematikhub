import { test } from "node:test";
import assert from "node:assert/strict";
import {
  boxplotGeometry, histogramBars, cumulativeCurvePoints, chartViewBounds, histogramHeightMode, discreteBars,
} from "../src/lib/math/statistical-chart-data";

test("boxplotGeometry maps a five-number summary to whisker/box coordinates", () => {
  const g = boxplotGeometry({ min: 2, q1: 5, median: 8, q3: 12, max: 15 });
  assert.deepEqual(g.whiskerLeft, [2, 5]);
  assert.deepEqual(g.whiskerRight, [12, 15]);
  assert.deepEqual(g.box, [5, 12]);
  assert.equal(g.median, 8);
});

test("boxplotGeometry throws on an out-of-order summary", () => {
  assert.throws(() => boxplotGeometry({ min: 10, q1: 5, median: 8, q3: 12, max: 15 }));
});

test("histogramBars computes frequency density for unequal interval widths", () => {
  const bars = histogramBars({ boundaries: [0, 10, 30], frequencies: [20, 20] });
  assert.equal(bars[0].density, 2);   // width 10, freq 20
  assert.equal(bars[1].density, 1);   // width 20, freq 20 — same freq, wider interval, half density
});

test("histogramBars handles a zero-frequency interval without NaN/Infinity", () => {
  const bars = histogramBars({ boundaries: [0, 10, 20], frequencies: [5, 0] });
  assert.equal(bars[1].density, 0);
  assert.ok(bars.every((b) => Number.isFinite(b.density)));
});

test("cumulativeCurvePoints returns boundary/percent pairs in order", () => {
  const pts = cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, 40, 100] });
  assert.deepEqual(pts, [[0, 0], [10, 40], [20, 100]]);
});

test("cumulativeCurvePoints throws on a decreasing cumulative percent", () => {
  assert.throws(() => cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, 60, 40] }));
});

test("chartViewBounds pads a degenerate all-equal boxplot summary to a non-zero-width box", () => {
  const [xMin, xMax] = chartViewBounds({ kind: "boxplot", summary: { min: 5, q1: 5, median: 5, q3: 5, max: 5 }, xLabel: "Værdi" });
  assert.ok(xMax > xMin);
});

test("chartViewBounds covers the full data range with margin for an equal-width histogram, using frequency (not density) for the y-bound", () => {
  const [xMin, xMax, yMin, yMax] = chartViewBounds({ kind: "histogram", data: { boundaries: [0, 10, 20], frequencies: [5, 15] }, xLabel: "Værdi" });
  assert.ok(xMin <= 0 && xMax >= 20);
  assert.ok(yMin <= 0 && yMax > 15); // equal-width intervals -> rendered height is raw frequency (15), not density (1.5)
});

test("histogramBars throws on a non-increasing boundary (zero or negative interval width)", () => {
  assert.throws(() => histogramBars({ boundaries: [0, 10, 10], frequencies: [5, 5] }));
});

test("histogramHeightMode returns \"frequency\" for equal-width intervals", () => {
  assert.strictEqual(histogramHeightMode({ boundaries: [0, 10, 20, 30], frequencies: [10, 40, 50] }), "frequency");
});

test("histogramHeightMode returns \"density\" for unequal-width intervals", () => {
  assert.strictEqual(histogramHeightMode({ boundaries: [0, 10, 15, 30], frequencies: [10, 40, 50] }), "density");
});

test("histogramBars rejects a non-finite frequency", () => {
  assert.throws(() => histogramBars({ boundaries: [0, 10, 20], frequencies: [5, NaN] }));
});

test("histogramBars rejects a negative frequency", () => {
  assert.throws(() => histogramBars({ boundaries: [0, 10, 20], frequencies: [5, -3] }));
});

test("histogramBars rejects a frequencies/boundaries length mismatch", () => {
  assert.throws(() => histogramBars({ boundaries: [0, 10, 20], frequencies: [5] }));
});

test("histogramBars every bar carries both density and raw frequency", () => {
  const bars = histogramBars({ boundaries: [0, 10, 30], frequencies: [20, 20] });
  assert.equal(bars[0].frequency, 20);
  assert.equal(bars[1].frequency, 20);
});

test("cumulativeCurvePoints rejects a cumulativePercent above 100", () => {
  assert.throws(() => cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, 50, 120] }));
});

test("cumulativeCurvePoints rejects a cumulativePercent below 0", () => {
  assert.throws(() => cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, -5, 100] }));
});

test("cumulativeCurvePoints rejects a boundaries/cumulativePercents length mismatch", () => {
  assert.throws(() => cumulativeCurvePoints({ boundaries: [0, 10, 20], cumulativePercents: [0, 100] }));
});

test("boxplotGeometry rejects a non-finite summary value", () => {
  assert.throws(() => boxplotGeometry({ min: 0, q1: 2, median: NaN, q3: 6, max: 8 }));
});

test("discreteBars pairs each category with its own height, in order", () => {
  const bars = discreteBars({ categories: [0, 1, 2, 3], heights: [4, 8, 6, 2] });
  assert.deepEqual(bars, [
    { category: 0, height: 4 },
    { category: 1, height: 8 },
    { category: 2, height: 6 },
    { category: 3, height: 2 },
  ]);
});

test("discreteBars rejects mismatched categories/heights lengths", () => {
  assert.throws(() => discreteBars({ categories: [0, 1, 2], heights: [4, 8] }));
});

test("discreteBars rejects a negative height", () => {
  assert.throws(() => discreteBars({ categories: [0, 1], heights: [4, -1] }));
});

test("discreteBars rejects duplicate categories", () => {
  assert.throws(() => discreteBars({ categories: [0, 1, 1], heights: [4, 8, 2] }));
});

test("discreteBars rejects an empty chart", () => {
  assert.throws(() => discreteBars({ categories: [], heights: [] }));
});

test("chartViewBounds covers a bar chart's full category range with margin", () => {
  const [xMin, xMax, yMin, yMax] = chartViewBounds({ kind: "bar", data: { categories: [0, 1, 2, 3], heights: [4, 8, 6, 2] }, xLabel: "Antal cykler", yLabel: "Antal husstande" });
  assert.ok(xMin < 0 && xMax > 3, `expected the category range to be padded, got [${xMin}, ${xMax}]`);
  assert.equal(yMin, 0);
  assert.ok(yMax > 8, `expected the y-bound to exceed the tallest bar (8), got ${yMax}`);
});
