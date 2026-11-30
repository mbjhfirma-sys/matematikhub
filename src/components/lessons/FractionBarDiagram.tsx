/**
 * Reusable fraction bar / area model (master prompt: "build a reusable
 * fraction visualization and interaction engine... support meaningful
 * representations such as fraction bars, area models"). Renders one or
 * two equal-size rectangles, each divided into `denominator` equal
 * vertical slices, with the first `shaded` slices (counted across both
 * rectangles, in reading order) filled — used both as the QUESTION itself
 * (fraction-meaning.visualize.v1, where the figure IS what the student
 * reads the fraction off of) and as a visual aid showing the GIVEN
 * operand(s) of a simplification or arithmetic exercise, never the
 * answer.
 */
export function FractionBarDiagram({ denominator, shaded, label }: { denominator: number; shaded: number; label?: string }) {
  const wholes = Math.max(1, Math.ceil(shaded / denominator));
  const boxWidth = 160;
  const boxHeight = 56;
  const gap = 14;
  const totalWidth = wholes * boxWidth + (wholes - 1) * gap;

  return (
    <figure className="flex flex-col items-center gap-1.5">
      <svg
        viewBox={`0 0 ${totalWidth} ${boxHeight}`}
        role="img"
        aria-label={`${shaded} af ${denominator} dele markeret${wholes > 1 ? ` (fordelt over ${wholes} figurer)` : ""}`}
        className="h-auto"
        style={{ width: Math.min(totalWidth, 340) }}
      >
        {Array.from({ length: wholes }, (_, box) => {
          const boxShadedStart = box * denominator;
          const shadedInThisBox = Math.max(0, Math.min(denominator, shaded - boxShadedStart));
          const x0 = box * (boxWidth + gap);
          return (
            <g key={box}>
              <rect x={x0} y={0} width={boxWidth} height={boxHeight} className="fill-white dark:fill-neutral-900" stroke="currentColor" strokeWidth={1.5} />
              {Array.from({ length: denominator }, (_, slice) => {
                const sliceWidth = boxWidth / denominator;
                const sliceX = x0 + slice * sliceWidth;
                return (
                  <rect
                    key={slice}
                    x={sliceX}
                    y={0}
                    width={sliceWidth}
                    height={boxHeight}
                    className={slice < shadedInThisBox ? "fill-brand-400/70 dark:fill-brand-500/60" : "fill-transparent"}
                    stroke="currentColor"
                    strokeWidth={0.75}
                    strokeOpacity={0.4}
                  />
                );
              })}
            </g>
          );
        })}
      </svg>
      {label && <figcaption className="text-xs text-neutral-500 dark:text-neutral-400">{label}</figcaption>}
    </figure>
  );
}
