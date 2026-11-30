import type { NumberLineParams } from "@/lib/exercise-generation/families/number-line-integer";

/**
 * Small inline SVG number line for number-line.integer-arithmetic.v1.
 * Deliberately shows an accurate, fully-labeled line and (for "movement")
 * an exact arrow from start through the computed movement — using the
 * number line to find the answer by counting is literally this lesson's
 * own taught method, not a leak of the answer (the same way a worked
 * example in the manuscript itself draws the movement on a line).
 */
export function NumberLineDiagram({ params }: { params: NumberLineParams }) {
  const lo = Math.min(params.template === "movement" ? params.start : params.a, params.template === "movement" ? params.start + params.delta : params.b) - 2;
  const hi = Math.max(params.template === "movement" ? params.start : params.a, params.template === "movement" ? params.start + params.delta : params.b) + 2;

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
          ? `Tallinje fra ${lo} til ${hi}, der viser bevægelse fra ${params.start}`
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

      {params.template === "movement" && start !== null && end !== null && (
        <>
          <line
            x1={x(start)}
            y1={20}
            x2={x(end) + (end > start ? -6 : 6)}
            y2={20}
            markerEnd="url(#numberline-arrowhead)"
            className="stroke-brand-500"
            strokeWidth={2.5}
          />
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
