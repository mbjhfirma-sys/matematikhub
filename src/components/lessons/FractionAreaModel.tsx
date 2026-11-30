import { FractionBarDiagram } from "./FractionBarDiagram";

/**
 * Area-model visualization for fraction-arithmetic.multiplication.v1 —
 * the manuscript's own worked example describes this exact picture
 * ("vist med arealmodel: 1 række af 2 ud af 2 rækker af 3 = 2 af 6
 * felter"). A rectangle is split into `aDenominator` rows and
 * `bDenominator` columns; the first `aNumerator` rows and first
 * `bNumerator` columns are each tinted, and their OVERLAP — exactly
 * `aNumerator * bNumerator` of the `aDenominator * bDenominator` total
 * cells — is tinted a third, darker way, visually proving
 * a/b · c/d = (a·c)/(b·d) by cell counting rather than just stating it.
 *
 * When the first operand is a whole number (aDenominator === 1, e.g. the
 * manuscript's "3 · 2/5"), a 2D grid degenerates to a single row — instead
 * this renders `aNumerator` separate copies of the second operand's own
 * fraction bar, which is the more natural picture for "3 groups of 2/5".
 */
export function FractionAreaModel({
  aNumerator,
  aDenominator,
  bNumerator,
  bDenominator,
}: {
  aNumerator: number;
  aDenominator: number;
  bNumerator: number;
  bDenominator: number;
}) {
  if (aDenominator === 1) {
    return (
      <div className="flex flex-col items-center gap-2">
        <div className="flex flex-wrap items-center justify-center gap-2">
          {Array.from({ length: aNumerator }, (_, i) => (
            <FractionBarDiagram key={i} denominator={bDenominator} shaded={bNumerator} />
          ))}
        </div>
        <p className="text-xs text-neutral-500 dark:text-neutral-400">
          {aNumerator} grupper af {bNumerator}/{bDenominator}
        </p>
      </div>
    );
  }

  const size = 180;
  const rowHeight = size / aDenominator;
  const colWidth = size / bDenominator;

  return (
    <figure className="flex flex-col items-center gap-1.5">
      <svg
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Arealmodel: ${aNumerator} ud af ${aDenominator} rækker gange ${bNumerator} ud af ${bDenominator} søjler`}
        style={{ width: size }}
      >
        <rect x={0} y={0} width={size} height={size} className="fill-white dark:fill-neutral-900" stroke="currentColor" strokeWidth={1.5} />
        {Array.from({ length: aDenominator }, (_, row) =>
          Array.from({ length: bDenominator }, (_, col) => {
            const rowSelected = row < aNumerator;
            const colSelected = col < bNumerator;
            const overlap = rowSelected && colSelected;
            return (
              <rect
                key={`${row}-${col}`}
                x={col * colWidth}
                y={row * rowHeight}
                width={colWidth}
                height={rowHeight}
                className={
                  overlap
                    ? "fill-brand-500/80 dark:fill-brand-400/80"
                    : rowSelected || colSelected
                      ? "fill-brand-200/60 dark:fill-brand-800/50"
                      : "fill-transparent"
                }
                stroke="currentColor"
                strokeWidth={0.75}
                strokeOpacity={0.35}
              />
            );
          }),
        )}
      </svg>
      <figcaption className="text-xs text-neutral-500 dark:text-neutral-400">
        {aNumerator} af {aDenominator} rækker · {bNumerator} af {bDenominator} søjler = {aNumerator * bNumerator} af {aDenominator * bDenominator} felter
      </figcaption>
    </figure>
  );
}
