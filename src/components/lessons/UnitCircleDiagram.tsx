"use client";

import { useCallback } from "react";
import { MathBoard, type JsxBoard } from "@/components/math-board/MathBoard";
import { drawAxes } from "@/components/math-board/graph-helpers";
import { pointOnUnitCircle } from "@/lib/math/unit-circle";

/**
 * The ONE shared, read-only unit-circle visual for every HF-MAT-C-17-03
 * through 17-06 family — explicitly built once and reused via a
 * `highlight` prop instead of four separate JSXGraph implementations
 * ("do not build six separate visual systems for six trigonometry
 * lessons"). Always draws the circle, the axes, the angle arc and the
 * radius to P; `highlight` adds only the ONE extra element each lesson's
 * own concept needs — cos's x-projection, sin's y-projection, both for the
 * point-coordinates lesson, or the tangent line for the tangent lesson —
 * so a student only ever sees the one geometric idea their current
 * question is actually about, never all four reinforcing each other into
 * visual noise.
 *
 * Never interactive (no draggable point) — every one of these lessons
 * asks the student to READ a value off a given, fixed angle, not to
 * explore by dragging (that is `interactive_exploration`-shaped future
 * work for a teaching-mode component, not this assessment visual).
 */
export type UnitCircleHighlight = "point" | "cosine" | "sine" | "tangent";

const RADIUS_COLOR = "#5a48d6";
const COSINE_COLOR = "#dc2626";
const SINE_COLOR = "#059669";

export function UnitCircleDiagram({ angleDegrees, highlight }: { angleDegrees: number; highlight: UnitCircleHighlight }) {
  const draw = useCallback(
    (board: JsxBoard) => {
      drawAxes(board);
      board.create("circle", [[0, 0], 1], { strokeColor: "#9ca3af", strokeWidth: 1.5, fillColor: "none" });

      const origin = board.create("point", [0, 0], { visible: false, fixed: true });
      const { x, y } = pointOnUnitCircle(angleDegrees);
      const p = board.create("point", [x, y], {
        name: "P",
        withLabel: true,
        fixed: true,
        size: 3,
        color: RADIUS_COLOR,
        label: { offset: [8, 8], fontSize: 13, cssStyle: "font-weight:600" },
      });
      board.create("segment", [origin, p], { strokeColor: RADIUS_COLOR, strokeWidth: 2 });

      const onPositiveXAxis = board.create("point", [1, 0], { visible: false, fixed: true });
      board.create("angle", [onPositiveXAxis, origin, p], {
        radius: 0.3,
        name: `${Math.round(angleDegrees)}°`,
        strokeColor: "#f59e0b",
        fillColor: "#f59e0b",
        fillOpacity: 0.15,
      });

      if (highlight === "cosine" || highlight === "point") {
        const footOnXAxis = board.create("point", [x, 0], { visible: false, fixed: true });
        board.create("segment", [p, footOnXAxis], { strokeColor: COSINE_COLOR, dash: 2, strokeWidth: 1.5 });
        board.create("segment", [origin, footOnXAxis], { strokeColor: COSINE_COLOR, strokeWidth: 3, name: "cos(v)", withLabel: highlight === "cosine" });
      }
      if (highlight === "sine" || highlight === "point") {
        const footOnYAxis = board.create("point", [0, y], { visible: false, fixed: true });
        board.create("segment", [p, footOnYAxis], { strokeColor: SINE_COLOR, dash: 2, strokeWidth: 1.5 });
        board.create("segment", [origin, footOnYAxis], { strokeColor: SINE_COLOR, strokeWidth: 3, name: "sin(v)", withLabel: highlight === "sine" });
      }
      if (highlight === "tangent") {
        const tangentFoot = board.create("point", [1, 0], { visible: false, fixed: true });
        const tangentPoint = board.create("point", [1, y / x], {
          name: "T",
          withLabel: true,
          fixed: true,
          size: 3,
          color: COSINE_COLOR,
          label: { offset: [8, 8], fontSize: 13, cssStyle: "font-weight:600" },
        });
        board.create("segment", [tangentFoot, tangentPoint], { strokeColor: COSINE_COLOR, strokeWidth: 3 });
        board.create("line", [p, tangentPoint], { strokeColor: "#9ca3af", dash: 2, strokeWidth: 1, straightFirst: false, straightLast: false });
      }
    },
    [angleDegrees, highlight],
  );

  // The tangent line's own height (tan v) can exceed the circle's radius
  // by a lot as v approaches 90° — widening the view just for that case,
  // rather than letting T render off-board.
  const tangentValue = highlight === "tangent" ? Math.abs(pointOnUnitCircle(angleDegrees).y / pointOnUnitCircle(angleDegrees).x) : 0;
  const bound = Math.max(1.6, tangentValue + 0.6);

  return (
    <MathBoard
      draw={draw}
      viewBounds={[-1.6, bound, -1.6, bound]}
      ariaLabel={`Enhedscirklen med punktet P for vinklen ${Math.round(angleDegrees)} grader`}
      className="h-72 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
    />
  );
}
