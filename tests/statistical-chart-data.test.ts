import { test } from "node:test";
import assert from "node:assert/strict";
import {
  boxplotGeometry, histogramBars, cumulativeCurvePoints, chartViewBounds,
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
  const [xMin, xMax] = chartViewBounds({ kind: "boxplot", summary: { min: 5, q1: 5, median: 5, q3: 5, max: 5 } });
  assert.ok(xMax > xMin);
});

test("chartViewBounds covers the full data range with margin for a histogram", () => {
  const [xMin, xMax, yMin, yMax] = chartViewBounds({ kind: "histogram", data: { boundaries: [0, 10, 20], frequencies: [5, 15] } });
  assert.ok(xMin <= 0 && xMax >= 20);
  assert.ok(yMin <= 0 && yMax > 1.5); // max density is 1.5 (15/10)
});

test("histogramBars throws on a non-increasing boundary (zero or negative interval width)", () => {
  assert.throws(() => histogramBars({ boundaries: [0, 10, 10], frequencies: [5, 5] }));
});
