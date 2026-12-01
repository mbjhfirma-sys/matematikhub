"use client";

import { useCallback } from "react";
import { MathBoard, type JsxBoard } from "@/components/math-board/MathBoard";
import { drawAxes, drawLinearFunction } from "@/components/math-board/graph-helpers";

/**
 * Shared assessment-mode board for every HF-MAT-C-09 family that asks a
 * student to read something OFF a graph rather than compute it from a
 * stated forskrift (`function-graph.read-value.v1`, `.find-input.v1`,
 * `.intercepts.v1`) — draws ONLY the line itself, deliberately never the
 * forskrift text, since showing the formula would let the student
 * compute the answer algebraically instead of actually reading the
 * graph, which is the whole point of these lessons.
 */
export function SingleFunctionGraphBoard({ a, b, viewBounds = 8 }: { a: number; b: number; viewBounds?: number }) {
  const draw = useCallback(
    (board: JsxBoard) => {
      drawAxes(board);
      drawLinearFunction(board, a, b, { color: "#5a48d6" });
    },
    [a, b],
  );

  return (
    <MathBoard
      draw={draw}
      viewBounds={[-viewBounds, viewBounds, -viewBounds, viewBounds]}
      ariaLabel="Koordinatsystem med grafen for en funktion f"
      className="h-72 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
    />
  );
}
