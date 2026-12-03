import type { NumberLineParams } from "@/lib/exercise-generation/families/number-line-integer";

/**
 * Small inline SVG number line for number-line.integer-arithmetic.v1.
 *
 * "compare" always shows both points on an accurately-scaled line — that
 * IS the taught method for this template ("se hvilket der ligger længst
 * til højre"), the same way a ruler is the tool for a measuring exercise,
 * not a leak of the answer.
 *
 * "movement" is different: a real, confirmed answer-leak existed here
 * before `revealMovement` was added — the diagram drew the exact movement
 * arrow all the way to its landing tick (`start + delta`, the answer
 * itself) UNCONDITIONALLY, before the student had even attempted the
 * question. Counting steps is this template's own cognitive task, not
 * something a pre-drawn, true-to-scale arrow can show without also
 * revealing where it lands. `revealMovement: false` (the independent-
 * practice default, before grading) now shows only the labeled line and
 * the marked start point — the student does the counting themselves;
 * `true` (after a correct answer, or in a teaching-mode/worked-example
 * context where showing the method is the whole point) reveals the full
 * arrow, reinforcing what was just learned or demonstrated.
 */
export function NumberLineDiagram({ params, revealMovement = true }: { params: NumberLineParams; revealMovement?: boolean }) {
  // When the movement template's end point must stay hidden, the viewport
  // itself must not be sized around it either — a range computed exactly
  // from `start + delta` would silently leak the answer's rough location
  // even with the arrow removed. A fixed, generous margin around `start`
  // alone (±10 comfortably covers this family's own |delta| <= 8 bound)
  // keeps the range itself answer-independent.
  let lo: number;
  let hi: number;
  if (params.template === "compare") {
    lo = Math.min(params.a, params.b) - 2;
    hi = Math.max(params.a, params.b) + 2;
  } else if (revealMovement) {
    lo = Math.min(params.start, params.start + params.delta) - 2;
    hi = Math.max(params.start, params.start + params.delta) + 2;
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

  const start = params.template === "movement" ? params.start : null;
  const end = params.template === "movement" ? params.start + params.delta : null;

  return (
    <svg
      viewBox={`0 0 ${width} 90`}
      role="img"
      aria-label={
        params.template === "movement"
          ? revealMovement
            ? `Tallinje fra ${lo} til ${hi}, der viser bevægelse fra ${params.start} til ${params.start + params.delta}`
            : `Tallinje fra ${lo} til ${hi}, med startpunktet ${params.start} markeret`
          : `Tallinje fra ${lo} til ${hi}, der viser tallene ${params.a} og ${params.b}`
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

      {params.template === "movement" && start !== null && (
        <>
          {revealMovement && end !== null && (
            <line
              x1={x(start)}
              y1={20}
              x2={x(end) + (end > start ? -6 : 6)}
              y2={20}
              markerEnd="url(#numberline-arrowhead)"
              className="stroke-brand-500"
              strokeWidth={2.5}
            />
          )}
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
