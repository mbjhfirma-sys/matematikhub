"use client";

import { useCallback } from "react";
import { MathBoard, type JsxBoard } from "@/components/math-board/MathBoard";
import { drawAxes, drawLinearFunction, drawMarkerPoint } from "@/components/math-board/graph-helpers";
import type { GraphicalSolveParams } from "@/lib/exercise-generation/families/linear-equation-graphical";

/**
 * Assessment-mode rendering for `linear-equation.graphical-solve.v1` — the
 * two lines are drawn and their real intersection IS marked (so the
 * student can see exactly which point to read), but deliberately with NO
 * coordinate label on that marker: labeling it would hand over the exact
 * answer through the illustration itself (master prompt's own "expected
 * answers must not be exposed through graphical hints"). The student
 * reads the point's coordinates off the grid, which is the lesson's own
 * actual skill ("aflæse skæringspunktets koordinater").
 */
export function GraphicalEquationBoard({ params }: { params: GraphicalSolveParams }) {
  const draw = useCallback(
    (board: JsxBoard) => {
      drawAxes(board);
      drawLinearFunction(board, params.a1, params.b1, { color: "#5a48d6", name: "f" });
      drawLinearFunction(board, params.a2, params.b2, { color: "#e07a5f", name: "g" });
      drawMarkerPoint(board, params.solutionX, params.solutionY, { color: "#1f2937" });
    },
    [params],
  );

  const margin = Math.max(Math.abs(params.solutionX), Math.abs(params.solutionY), 3) + 3;

  return (
    <MathBoard
      draw={draw}
      viewBounds={[-margin, margin, -margin, margin]}
      ariaLabel="Koordinatsystem med graferne for f og g, der skærer hinanden i ét punkt"
      className="h-72 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
    />
  );
}
