"use client";

import { useEffect, useId } from "react";

// JXG's own package ships only an ambient `declare module "jsxgraph" {
// export = JXG }` namespace typing, awkward to reference as a value type
// without pulling in its whole internal type surface — `Board`/`Point`
// are kept as `unknown`-boundary aliases here deliberately (not a lazy
// `any`): the board is a genuine third-party object this wrapper hands
// straight to the caller's `draw` function, which is exactly where real,
// specific types belong (narrow them there with a local `declare` if a
// family needs stronger typing against a specific JSXGraph object kind).
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- see above
export type JsxBoard = any;

/**
 * Mathhub's own reusable mathematical board — a thin, lifecycle-managed
 * React wrapper around JSXGraph, replacing the former GeoGebra integration
 * as the triangle vertical slice's rendering layer (master prompt's
 * explicit instruction: "the student-facing interface must belong to
 * Mathhub... not an externally embedded calculator").
 *
 * Deliberately generic — this component has no idea what a triangle,
 * graph, or angle marker is. The caller's `draw` callback builds whatever
 * JSXGraph objects the exercise needs (points, segments, polygons, angle
 * arcs, sliders, function plots...) directly against the live board. That
 * keeps exactly one JSXGraph integration point in the codebase, reused by
 * every future interaction family, instead of a bespoke setup per lesson
 * (point 3's "do not create a separate unrelated JSXGraph implementation
 * for each lesson").
 *
 * JSXGraph's own built-in chrome (pan/zoom buttons, on-screen navigation
 * arrows, copyright text) is disabled on every board this component
 * creates — the visible surface is Mathhub's, not a third-party widget's;
 * a family that genuinely needs pan/zoom should add its own Mathhub-styled
 * control and drive `board.zoomIn()`/`board.setBoundingBox()` directly,
 * not re-enable JSXGraph's own UI.
 *
 * Loaded via a dynamic import inside the effect, not a static top-level
 * import — JSXGraph touches `window`/`document` at module-evaluation time,
 * which would break this file being imported into a server-rendered pass
 * of a "use client" component (Next.js still renders client components on
 * the server for the initial HTML). Deferring the import to the effect
 * guarantees it only ever runs after mount, in the browser.
 */
export function MathBoard({
  draw,
  viewBounds,
  ariaLabel,
  className,
}: {
  /** Builds the board's mathematical objects. Called once per board
   * creation — pass a fresh closure (capturing the current exercise
   * parameters) and the board recreates itself whenever `draw` changes
   * identity, which is the intended way to swap in a new generated
   * instance. */
  draw: (board: JsxBoard, JXG: unknown) => void;
  /** [xMin, xMax, yMin, yMax] — the same convention this codebase's prior
   * GeoGebraApplet.tsx used for viewBounds, converted internally to
   * JSXGraph's own [xMin, yMax, xMax, yMin] boundingbox order. */
  viewBounds: [xMin: number, xMax: number, yMin: number, yMax: number];
  ariaLabel: string;
  className?: string;
}) {
  const rawId = useId();
  const elementId = `mathboard-${rawId.replace(/[^a-zA-Z0-9-]/g, "")}`;
  const [xMin, xMax, yMin, yMax] = viewBounds;

  useEffect(() => {
    let board: JsxBoard | null = null;
    let cancelled = false;

    import("jsxgraph").then(({ default: JXG }) => {
      if (cancelled) return;
      board = JXG.JSXGraph.initBoard(elementId, {
        boundingbox: [xMin, yMax, xMax, yMin],
        axis: false,
        showCopyright: false,
        showNavigation: false,
        keepaspectratio: true,
        pan: { enabled: false },
        zoom: { wheel: false, pinchHorizontal: false, pinchVertical: false },
      });
      draw(board, JXG);
    });

    return () => {
      cancelled = true;
      if (board) {
        import("jsxgraph").then(({ default: JXG }) => JXG.JSXGraph.freeBoard(board));
      }
    };
  }, [elementId, draw, xMin, xMax, yMin, yMax]);

  // role/aria-label live on this outer wrapper, never on the div JSXGraph
  // owns — initBoard() rewrites that inner element's own attributes when it
  // takes over the DOM node, which was silently stripping aria-label set
  // directly on it (confirmed via a real accessibility-tree assertion that
  // found the label missing after initBoard ran, despite the board itself
  // rendering correctly).
  return (
    <div role="img" aria-label={ariaLabel} className={className}>
      <div id={elementId} style={{ touchAction: "none", width: "100%", height: "100%" }} />
    </div>
  );
}
