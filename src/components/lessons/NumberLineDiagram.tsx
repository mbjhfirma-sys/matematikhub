import type { NumberLineParams } from "@/lib/exercise-generation/families/number-line-integer";

/**
 * "sequence" is a superset of "movement" for MULTIPLE successive moves
 * from the same start (e.g. "flyt 9 til højre og derpå 5 til venstre") —
 * used by StructuredTaskExercise's own legacy-prompt number-line visual
 * (engineering-efficiency-and-architecture-correction directive §1: reuse
 * this same diagram for static structured_task content, not a second
 * number-line component). Kept as a separate template rather than
 * generalizing "movement" itself, since `number-line.integer-arithmetic.v1`
 * (the only producer of "movement"/"compare") only ever has one delta —
 * widening its own params shape for a case it never needs would be an
 * unrelated change to an approved, live family.
 */
export type NumberLineDiagramParams = NumberLineParams | { template: "sequence"; start: number; moves: number[] };

/**
 * Small inline SVG number line, shared by number-line.integer-
 * arithmetic.v1's generated widget and StructuredTaskExercise's static
 * "numberline" componentKey content.
 *
 * "compare" always shows both points on an accurately-scaled line — that
 * IS the taught method for this template ("se hvilket der ligger længst
 * til højre"), the same way a ruler is the tool for a measuring exercise,
 * not a leak of the answer.
 *
 * "movement"/"sequence" are different: a real, confirmed answer-leak
 * existed here before `revealMovement` was added — the diagram drew the
 * exact movement arrow all the way to its landing tick (the answer
 * itself) UNCONDITIONALLY, before the student had even attempted the
 * question. Counting steps is this template's own cognitive task, not
 * something a pre-drawn, true-to-scale arrow can show without also
 * revealing where it lands. `revealMovement: false` (the independent-
 * practice default, before grading) now shows only the labeled line and
 * the marked start point — the student does the counting themselves;
 * `true` (after a correct answer, or in a teaching-mode/worked-example
 * context where showing the method is the whole point) reveals the full
 * arrow(s), reinforcing what was just learned or demonstrated.
 */
export function NumberLineDiagram({ params, revealMovement = true }: { params: NumberLineDiagramParams; revealMovement?: boolean }) {
  // When the movement template's end point must stay hidden, the viewport
  // itself must not be sized around it either — a range computed exactly
  // from `start + delta` would silently leak the answer's rough location
  // even with the arrow removed. A fixed, generous margin around `start`
  // alone (±10 comfortably covers this family's own |delta| <= 8 bound)
  // keeps the range itself answer-independent.
  // Every waypoint the student will see once movement is revealed: just
  // [start, start+delta] for "movement", or the full running-sum path for
  // "sequence" — computed once so both the range and the rendering below
  // share the same source of truth.
  const waypoints: number[] =
    params.template === "movement"
      ? [params.start, params.start + params.delta]
      : params.template === "sequence"
        ? params.moves.reduce((acc, move) => [...acc, acc[acc.length - 1] + move], [params.start])
        : [];

  let lo: number;
  let hi: number;
  if (params.template === "compare") {
    lo = Math.min(params.a, params.b) - 2;
    hi = Math.max(params.a, params.b) + 2;
  } else if (revealMovement) {
    lo = Math.min(...waypoints) - 2;
    hi = Math.max(...waypoints) + 2;
  } else {
    lo = params.start - 10;
    hi = params.start + 10;
  }

  const width = 480;
  const margin = 24;
  const usableWidth = width - 2 * margin;
  const x = (v: number) => margin + ((v - lo) / (hi - lo)) * usableWidth;
  const skipLabels = hi - lo > 18;

  const ticks = [];
  for (let v = lo; v <= hi; v++) ticks.push(v);

  const hasWaypoints = params.template === "movement" || params.template === "sequence";
  const start = hasWaypoints ? waypoints[0] : null;

  return (
    <svg
      viewBox={`0 0 ${width} 90`}
      role="img"
      aria-label={
        hasWaypoints
          ? revealMovement
            ? `Tallinje fra ${lo} til ${hi}, der viser bevægelse fra ${waypoints.join(" til ")}`
            : `Tallinje fra ${lo} til ${hi}, med startpunktet ${params.start} markeret`
          : params.template === "compare"
            ? `Tallinje fra ${lo} til ${hi}, der viser tallene ${params.a} og ${params.b}`
            : `Tallinje fra ${lo} til ${hi}`
      }
      className="w-full max-w-md"
    >
      <defs>
        <marker id="numberline-arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" className="fill-brand-500" />
        </marker>
      </defs>

      <line x1={margin} y1={45} x2={width - margin} y2={45} className="stroke-neutral-400 dark:stroke-neutral-600" strokeWidth={1.5} />

      {ticks.map((v) => (
        <g key={v}>
          <line x1={x(v)} y1={38} x2={x(v)} y2={52} className="stroke-neutral-400 dark:stroke-neutral-600" strokeWidth={v === 0 ? 2 : 1} />
          {(!skipLabels || v % 2 === 0) && (
            <text x={x(v)} y={68} textAnchor="middle" fontSize={11} className="fill-neutral-500 dark:fill-neutral-400">
              {v}
            </text>
          )}
        </g>
      ))}

      {hasWaypoints && start !== null && (
        <>
          {revealMovement &&
            waypoints.slice(1).map((end, i) => {
              const from = waypoints[i];
              return (
                <line
                  key={i}
                  x1={x(from)}
                  y1={20 - i * 12}
                  y2={20 - i * 12}
                  x2={x(end) + (end > from ? -6 : 6)}
                  markerEnd="url(#numberline-arrowhead)"
                  className="stroke-brand-500"
                  strokeWidth={2.5}
                />
              );
            })}
          <circle cx={x(start)} cy={45} r={5} className="fill-brand-600" />
          <text x={x(start)} y={14} textAnchor="middle" fontSize={11} className="fill-brand-600 font-medium">
            start
          </text>
        </>
      )}

      {params.template === "compare" && (
        <>
          <circle cx={x(params.a)} cy={45} r={5} className="fill-brand-600" />
          <circle cx={x(params.b)} cy={45} r={5} className="fill-brand-600" />
        </>
      )}
    </svg>
  );
}
