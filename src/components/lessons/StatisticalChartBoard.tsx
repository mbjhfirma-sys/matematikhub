"use client";

import { useCallback } from "react";
import { MathBoard, type JsxBoard } from "@/components/math-board/MathBoard";
import { drawAxes } from "@/components/math-board/graph-helpers";
import {
  boxplotGeometry,
  histogramBars,
  histogramHeightMode,
  cumulativeCurvePoints,
  discreteBars,
  chartViewBounds,
  type StatisticalChartSpec,
  type FiveNumberSummary,
} from "@/lib/math/statistical-chart-data";

/**
 * The ONE shared statistical chart visual for søjlediagram (discrete bar
 * chart)/histogram/boksplot/sumkurve — built once and configured via
 * `spec` instead of one
 * JSXGraph implementation per chart type per lesson, same precedent
 * `UnitCircleDiagram.tsx` already set for trigonometry's 4 unit-circle
 * lessons. Every landmark is labeled by its symbolic name only (`"Min"`,
 * `"Q1"`, `"Median"`, ...) — NEVER by its numeric value — so reading the
 * actual value still requires reading the position against the axis, not
 * reading a printed number off the chart itself.
 */
const BRAND_COLOR = "#5a48d6";
const BRAND_LIGHT = "#8b7ae7";
const MEDIAN_COLOR = "#dc2626";

const BOX_HALF_HEIGHT = 0.3;
const BAR_HALF_WIDTH = 0.3;
const LABEL_OPTIONS = { offset: [0, 14] as [number, number], fontSize: 12 };

function drawBoxplotAt(board: JsxBoard, summary: FiveNumberSummary, yCenter: number, labelPrefix: string) {
  const g = boxplotGeometry(summary);
  const landmark = (value: number, name: string) =>
    board.create("point", [value, yCenter], {
      name: `${labelPrefix}${name}`,
      withLabel: true,
      fixed: true,
      size: 2,
      color: BRAND_COLOR,
      label: LABEL_OPTIONS,
    });

  const minPoint = landmark(g.whiskerLeft[0], "Min");
  const q1Point = landmark(g.box[0], "Q1");
  landmark(g.median, "Median");
  const q3Point = landmark(g.box[1], "Q3");
  const maxPoint = landmark(g.whiskerRight[1], "Max");

  board.create("segment", [minPoint, q1Point], { strokeColor: BRAND_COLOR, strokeWidth: 2 });
  board.create("segment", [q3Point, maxPoint], { strokeColor: BRAND_COLOR, strokeWidth: 2 });
  board.create(
    "polygon",
    [
      [g.box[0], yCenter - BOX_HALF_HEIGHT],
      [g.box[0], yCenter + BOX_HALF_HEIGHT],
      [g.box[1], yCenter + BOX_HALF_HEIGHT],
      [g.box[1], yCenter - BOX_HALF_HEIGHT],
    ],
    { fillColor: BRAND_LIGHT, fillOpacity: 0.25, vertices: { visible: false }, borders: { strokeColor: BRAND_COLOR, strokeWidth: 2 } },
  );
  board.create(
    "segment",
    [
      [g.median, yCenter - BOX_HALF_HEIGHT],
      [g.median, yCenter + BOX_HALF_HEIGHT],
    ],
    { strokeColor: MEDIAN_COLOR, strokeWidth: 2 },
  );
}

export function StatisticalChartBoard({ spec, ariaLabel }: { spec: StatisticalChartSpec; ariaLabel: string }) {
  const draw = useCallback(
    (board: JsxBoard) => {
      if (spec.kind === "boxplot" || spec.kind === "boxplot-compare") {
        // A boxplot's y-axis carries no statistical meaning (the
        // manuscript's own point: "Boksens højde på papiret er ikke en
        // statistisk størrelse") — only the x-axis gets a real label.
        drawAxes(board, { xLabel: spec.xLabel });
      } else if (spec.kind === "histogram") {
        const mode = histogramHeightMode(spec.data);
        drawAxes(board, { xLabel: spec.xLabel, yLabel: mode === "frequency" ? "Frekvens (%)" : "Frekvens/bredde" });
      } else if (spec.kind === "bar") {
        drawAxes(board, { xLabel: spec.xLabel, yLabel: spec.yLabel });
      } else {
        drawAxes(board, { xLabel: spec.xLabel, yLabel: "Kumuleret frekvens (%)" });
      }

      if (spec.kind === "boxplot") {
        drawBoxplotAt(board, spec.summary, 0, "");
      } else if (spec.kind === "boxplot-compare") {
        drawBoxplotAt(board, spec.summaries[0], 1.5, `${spec.labels[0]}: `);
        drawBoxplotAt(board, spec.summaries[1], 0, `${spec.labels[1]}: `);
      } else if (spec.kind === "histogram") {
        const mode = histogramHeightMode(spec.data);
        for (const bar of histogramBars(spec.data)) {
          const height = mode === "frequency" ? bar.frequency : bar.density;
          board.create(
            "polygon",
            [
              [bar.x0, 0],
              [bar.x0, height],
              [bar.x1, height],
              [bar.x1, 0],
            ],
            { fillColor: BRAND_LIGHT, fillOpacity: 0.4, vertices: { visible: false }, borders: { strokeColor: BRAND_COLOR, strokeWidth: 1.5 } },
          );
        }
        // Boundary ticks are GIVEN data (the chart's own axis ticks, not
        // the derived answer) — safe to label with the real number,
        // unlike a bar's own height. `visible: false` here would also
        // hide the attached label (JSXGraph renders a point and its
        // label as one `display:none` unit when the point itself is
        // invisible — confirmed empirically via a real-browser check,
        // not an assumption) — use a zero-opacity marker instead, so the
        // point stays genuinely invisible while its label still renders.
        for (const boundary of spec.data.boundaries) {
          board.create("point", [boundary, 0], { name: String(boundary), withLabel: true, fixed: true, size: 1, strokeOpacity: 0, fillOpacity: 0, label: LABEL_OPTIONS });
        }
      } else if (spec.kind === "bar") {
        // Narrow bars with real GAPS between them (manuscript's own
        // "Mellemrummene mellem søjlerne viser, at det er særskilte
        // værdier") — unlike a histogram's touching blocks, which is
        // exactly the visual contrast HF-MAT-C-20-09's own family needs.
        for (const bar of discreteBars(spec.data)) {
          board.create(
            "polygon",
            [
              [bar.category - BAR_HALF_WIDTH, 0],
              [bar.category - BAR_HALF_WIDTH, bar.height],
              [bar.category + BAR_HALF_WIDTH, bar.height],
              [bar.category + BAR_HALF_WIDTH, 0],
            ],
            { fillColor: BRAND_LIGHT, fillOpacity: 0.4, vertices: { visible: false }, borders: { strokeColor: BRAND_COLOR, strokeWidth: 1.5 } },
          );
        }
        // Category ticks are GIVEN data too (same reasoning as the
        // histogram's boundary ticks above).
        for (const category of spec.data.categories) {
          board.create("point", [category, 0], { name: String(category), withLabel: true, fixed: true, size: 1, strokeOpacity: 0, fillOpacity: 0, label: LABEL_OPTIONS });
        }
      } else {
        // sumkurve
        const points = cumulativeCurvePoints(spec.data).map(([x, y]) =>
          board.create("point", [x, y], { fixed: true, withLabel: false, size: 2, color: BRAND_COLOR }),
        );
        for (let i = 1; i < points.length; i++) {
          board.create("segment", [points[i - 1], points[i]], { strokeColor: BRAND_COLOR, strokeWidth: 2, straightFirst: false, straightLast: false });
        }
      }
    },
    [spec],
  );

  return (
    <MathBoard
      draw={draw}
      viewBounds={chartViewBounds(spec)}
      ariaLabel={ariaLabel}
      className="h-72 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
    />
  );
}
