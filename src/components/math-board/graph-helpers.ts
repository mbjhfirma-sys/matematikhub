import type { JsxBoard } from "./MathBoard";
import { formatNumberDa } from "@/lib/math/format-da";

/**
 * Reusable JSXGraph element factories on top of `MathBoard` — the shared
 * drawing layer `graph-math.ts`'s authoritative numbers get rendered
 * through (master prompt: "reuse this infrastructure across teaching,
 * assessment and remediation," "do not create a separate unrelated
 * JSXGraph implementation for each lesson"). Every function here is a
 * thin wrapper around JSXGraph's own element API — the real math lives
 * in `graph-math.ts`, never recomputed here. Not independently unit-
 * tested (JSXGraph needs a real DOM/canvas); verified instead by the
 * real-browser specs that render boards built from these.
 */

const BRAND_COLOR = "#5a48d6";
const BRAND_LIGHT = "#8b7ae7";

export type AxisOptions = { xLabel?: string; yLabel?: string };

/** x/y axes with a light grid — the same board every lesson's graph
 * starts from, so students always read a consistent coordinate system. */
export function drawAxes(board: JsxBoard, options: AxisOptions = {}): void {
  board.create("axis", [[0, 0], [1, 0]], {
    name: options.xLabel ?? "x",
    withLabel: true,
    label: { position: "rt", offset: [-10, 10] },
  });
  board.create("axis", [[0, 0], [0, 1]], {
    name: options.yLabel ?? "y",
    withLabel: true,
    label: { position: "rt", offset: [10, -10] },
  });
  board.create("grid", [], { strokeColor: "#e5e5e5", strokeOpacity: 0.6 });
}

export type LineStyle = { color?: string; strokeWidth?: number; dash?: number; name?: string };

/** y = a*x + b, drawn as a `functiongraph` (not a two-point `line`) so it
 * extends cleanly to the board's own edges regardless of viewBounds. */
export function drawLinearFunction(board: JsxBoard, a: number, b: number, style: LineStyle = {}): JsxBoard {
  return board.create("functiongraph", [(x: number) => a * x + b], {
    strokeColor: style.color ?? BRAND_COLOR,
    strokeWidth: style.strokeWidth ?? 2,
    dash: style.dash ?? 0,
    name: style.name ?? "",
    withLabel: Boolean(style.name),
    label: { fontSize: 14, cssStyle: "font-weight:600" },
  });
}

/** y = startValue * growthFactor^x — HF-MAT-C-11's exponential model. */
export function drawExponentialFunction(board: JsxBoard, startValue: number, growthFactor: number, style: LineStyle = {}): JsxBoard {
  return board.create("functiongraph", [(x: number) => startValue * Math.pow(growthFactor, x)], {
    strokeColor: style.color ?? BRAND_COLOR,
    strokeWidth: style.strokeWidth ?? 2,
    name: style.name ?? "",
  });
}

export type PointStyle = { color?: string; name?: string; size?: number; withLabel?: boolean };

/** A plain, non-interactive marker — e.g. an intersection point shown for
 * context without exposing its coordinates as text (assessment mode
 * must never leak the answer through the illustration itself). */
export function drawMarkerPoint(board: JsxBoard, x: number, y: number, style: PointStyle = {}): JsxBoard {
  return board.create("point", [x, y], {
    name: style.name ?? "",
    withLabel: style.withLabel ?? false,
    fixed: true,
    size: style.size ?? 3,
    color: style.color ?? BRAND_COLOR,
  });
}

/** A point labeled with its own coordinates — used only in teaching or
 * remediation illustrations, never in a live assessment board (that
 * would hand the student the answer). */
export function drawLabeledPoint(board: JsxBoard, x: number, y: number, style: PointStyle = {}): JsxBoard {
  return board.create("point", [x, y], {
    // Danish decimal comma, never a raw JS dot — the default label is
    // reachable with a genuinely non-integer x/y (e.g. a line
    // intersection), confirmed via graph-equation-explore.ts's own
    // caller, which passes no explicit `name` and relies on this default.
    name: style.name ?? `(${formatNumberDa(x)}, ${formatNumberDa(y)})`,
    withLabel: true,
    fixed: true,
    size: style.size ?? 3,
    color: style.color ?? BRAND_COLOR,
    label: { offset: [8, 8], fontSize: 13, cssStyle: "font-weight:600" },
  });
}

/**
 * A draggable point for assessment-mode "place the point" interactions.
 * `onDrag` fires on every move with the point's live board coordinates —
 * the caller (a React component) is responsible for grading the final
 * position against `graph-math.ts`'s own authoritative answer, never
 * this helper. Snaps to whole-unit grid coordinates by default (every
 * assessment family using this draws its answers from an integer grid,
 * matching the "same operation keyboard-nudge buttons" interaction this
 * project pairs it with) — pass `snap: false` for a free-floating point.
 * Pass `lockY` to constrain the point to a horizontal line (e.g. a
 * boxplot landmark that only ever moves along the number line) — this
 * makes the y-coordinate a JSXGraph function-coordinate rather than a
 * free one, so JSXGraph itself refuses to move it off that line; it is
 * not a snap-back applied after the fact.
 */
export function drawDraggablePoint(
  board: JsxBoard,
  initial: [number, number],
  onDrag?: (x: number, y: number) => void,
  style: PointStyle & { snap?: boolean; lockY?: number } = {},
): JsxBoard {
  const snap = style.snap ?? true;
  const lockY = style.lockY;
  const coords = lockY === undefined ? initial : [initial[0], () => lockY];
  const point = board.create("point", coords, {
    name: style.name ?? "",
    withLabel: Boolean(style.name),
    fixed: false,
    size: style.size ?? 4,
    color: style.color ?? BRAND_LIGHT,
    snapToGrid: snap,
    snapSizeX: 1,
    snapSizeY: 1,
  });
  if (onDrag) {
    point.on("drag", () => onDrag(point.X(), point.Y()));
  }
  return point;
}

/**
 * A slider bound to one named parameter — teaching mode's own
 * "manipulate parameters, observe relationships." `onChange` fires with
 * the slider's current value on every drag; read `.Value()` directly
 * for the value at any later time without waiting for a change event.
 */
export function drawSlider(
  board: JsxBoard,
  options: { topLeft: [number, number]; bottomRight: [number, number]; range: [min: number, initial: number, max: number]; name: string; onChange?: (value: number) => void },
): JsxBoard {
  const slider = board.create("slider", [options.topLeft, options.bottomRight, options.range], {
    name: options.name,
    snapWidth: 0.1,
  });
  if (options.onChange) {
    slider.on("drag", () => options.onChange!(slider.Value()));
  }
  return slider;
}

/**
 * A right-triangle "slope triangle" between two points on a line — the
 * classic Δx/Δy visualization for teaching or correcting a slope
 * misconception, built from the exact two points given, never a fixed
 * demo pair.
 */
export function drawSlopeTriangle(board: JsxBoard, p1: [number, number], p2: [number, number], style: LineStyle = {}): JsxBoard[] {
  const corner: [number, number] = [p2[0], p1[1]];
  const color = style.color ?? BRAND_COLOR;
  const horizontal = board.create("segment", [p1, corner], { strokeColor: color, dash: 2, strokeWidth: 1.5 });
  const vertical = board.create("segment", [corner, p2], { strokeColor: color, dash: 2, strokeWidth: 1.5 });
  const dxLabel = board.create("text", [(p1[0] + p2[0]) / 2, p1[1] - 0.4, () => `Δx = ${(p2[0] - p1[0]).toFixed(1)}`], {
    fontSize: 12,
    color,
    anchorX: "middle",
  });
  const dyLabel = board.create("text", [p2[0] + 0.3, (p1[1] + p2[1]) / 2, () => `Δy = ${(p2[1] - p1[1]).toFixed(1)}`], {
    fontSize: 12,
    color,
  });
  return [horizontal, vertical, dxLabel, dyLabel];
}
