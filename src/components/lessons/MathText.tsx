import { Fragment } from "react";
import { parseMathText, formatExponentForDisplay } from "@/lib/math-text/parse-math-text";

/**
 * The one shared mathematical-text renderer (PLATFORM-WIDE MATHEMATICAL
 * RENDERING OPTIMIZATION directive) — wraps `parseMathText` and renders
 * recognized exponent spans as real `<sup>` superscripts instead of a
 * literal "^" character. Plugged into the shared presentation primitives
 * (`exercise-ui.tsx`, `GradedBlockSteps.tsx`, `LessonStepPath.tsx`) rather
 * than reimplemented per widget, so every consumer of those benefits
 * automatically. Renders plain text completely unchanged whenever
 * `parseMathText` finds nothing to convert — a pure superset of just
 * printing the string.
 */
export function MathText({ text }: { text: string }) {
  const segments = parseMathText(text);
  if (segments.length === 1 && segments[0].type === "text") return <>{text}</>;
  return (
    <>
      {segments.map((segment, i) =>
        segment.type === "text" ? (
          <Fragment key={i}>{segment.value}</Fragment>
        ) : (
          // Recurse on both sides: a nested case like "(2^3)^2" (power of a
          // power) only matches the OUTER "^" at the top level, leaving the
          // inner "2^3" sitting unconverted, as literal text, inside
          // `base` — worse than not converting at all if left as-is.
          // Recursing is safe (never infinite): each call only ever sees a
          // strictly shorter, already-captured sub-token, never the
          // original string.
          <Fragment key={i}>
            <MathText text={segment.base} />
            <sup>
              <MathText text={formatExponentForDisplay(segment.exponent)} />
            </sup>
          </Fragment>
        ),
      )}
    </>
  );
}
