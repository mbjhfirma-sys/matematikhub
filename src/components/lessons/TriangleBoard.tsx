"use client";

import { useCallback } from "react";
import { MathBoard, type JsxBoard } from "@/components/math-board/MathBoard";
import { roleLetters, type TriangleTaskGivens, type TriangleVertex } from "@/lib/validation/triangle-task";

function otherTwoVertices(exclude: TriangleVertex): [TriangleVertex, TriangleVertex] {
  const rest = (["A", "B", "C"] as const).filter((v) => v !== exclude);
  return [rest[0], rest[1]];
}

/** The side for a role is the segment between the two vertices that are
 * NOT the role's own letter's vertex — e.g. side "a" (role: opposite, if
 * givenAngleVertex is A) is opposite vertex A, so it connects the other
 * two vertices, never A itself. Mirrors `roleLetters`'s own naming
 * convention instead of hardcoding which vertex plays which part. */
function verticesForRole(g: Pick<TriangleTaskGivens, "rightAngleVertex" | "givenAngleVertex">, role: keyof ReturnType<typeof roleLetters>) {
  const oppositeVertex = roleLetters(g)[role].toUpperCase() as TriangleVertex;
  return otherTwoVertices(oppositeVertex);
}

function viewBoundsFor(coords: Record<TriangleVertex, { x: number; y: number }>): [number, number, number, number] {
  const maxX = Math.max(coords.A.x, coords.B.x, coords.C.x);
  const maxY = Math.max(coords.A.y, coords.B.y, coords.C.y);
  const margin = Math.max(maxX, maxY, 1) * 0.35;
  return [-margin, maxX + margin, -margin, maxY + margin];
}

/**
 * Renders a right triangle on Mathhub's own JSXGraph-backed MathBoard —
 * replaces the former GeoGebraApplet rendering for triangle_task (master
 * prompt's explicit instruction to remove the GeoGebra dependency).
 *
 * Every number shown — vertex positions, the right-angle marker, the given
 * angle's arc — is computed from the same `TriangleTaskGivens` the prompt
 * text, grading and worked solution already use (§22's one source of
 * truth), via `triangleVertexCoordinates` upstream (unchanged, still in
 * `src/lib/validation/triangle-task.ts`) and `roleLetters` for consistent
 * labeling. The unknown side's numeric length is never drawn on the board,
 * matching the original design (the figure shows letters, the prompt text
 * states the known value) and the master prompt's own "do not reveal
 * assessment answers through automatic animations/illustrations" rule.
 */
export function TriangleBoard({ givens, coords }: { givens: TriangleTaskGivens; coords: Record<TriangleVertex, { x: number; y: number }> }) {
  const draw = useCallback(
    (board: JsxBoard) => {
      const points: Partial<Record<TriangleVertex, JsxBoard>> = {};
      for (const vertex of ["A", "B", "C"] as const) {
        points[vertex] = board.create("point", [coords[vertex].x, coords[vertex].y], {
          name: vertex,
          fixed: true,
          size: 3,
          color: "#5a48d6",
          label: { offset: [8, 8], fontSize: 15, cssStyle: "font-weight:600" },
        });
      }
      const A = points.A!,
        B = points.B!,
        C = points.C!;

      board.create("polygon", [A, B, C], {
        fillColor: "#8b7ae7",
        fillOpacity: 0.12,
        borders: { strokeColor: "#5a48d6", strokeWidth: 2 },
        vertices: { visible: false },
      });

      const [r1, r2] = otherTwoVertices(givens.rightAngleVertex);
      board.create("angle", [points[r1]!, points[givens.rightAngleVertex]!, points[r2]!], {
        type: "square",
        radius: 0.5,
        fillColor: "none",
        strokeColor: "#5a48d6",
        strokeWidth: 1.5,
        name: "",
        withLabel: false,
      });

      const [g1, g2] = otherTwoVertices(givens.givenAngleVertex);
      board.create("angle", [points[g1]!, points[givens.givenAngleVertex]!, points[g2]!], {
        radius: 0.9,
        fillColor: "#f3f2fd",
        fillOpacity: 0.6,
        strokeColor: "#6d5ce4",
        name: `${givens.givenAngleDegrees}°`,
        label: { fontSize: 13, color: "#5a48d6", cssStyle: "font-weight:600" },
      });

      const labelMidpoint = (v1: TriangleVertex, v2: TriangleVertex, text: string) => {
        board.create(
          "text",
          [() => (coords[v1].x + coords[v2].x) / 2, () => (coords[v1].y + coords[v2].y) / 2, text],
          { fontSize: 14, color: "#44403c", anchorX: "middle", cssStyle: "font-weight:500" },
        );
      };

      for (const role of ["hypotenuse", "opposite", "adjacent"] as const) {
        const [v1, v2] = verticesForRole(givens, role);
        const letter = roleLetters(givens)[role];
        labelMidpoint(v1, v2, role === givens.unknownSideRole ? `${letter} = ?` : letter);
      }
    },
    [givens, coords],
  );

  return (
    <MathBoard
      draw={draw}
      viewBounds={viewBoundsFor(coords)}
      ariaLabel={`Retvinklet trekant ABC med ret vinkel ved ${givens.rightAngleVertex}, vinkel ${givens.givenAngleDegrees} grader ved ${givens.givenAngleVertex}`}
      className="h-64 w-full rounded-xl border border-neutral-200 bg-white dark:border-neutral-800 dark:bg-neutral-900"
    />
  );
}
