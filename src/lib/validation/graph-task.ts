import { ComputeEngine, type BoxedExpression } from "@cortex-js/compute-engine";

let engine: ComputeEngine | undefined;
function ce(): ComputeEngine {
  engine ??= new ComputeEngine();
  return engine;
}

/**
 * Server-side, deterministic verification for a "find the parameters"
 * graph task (Part 4.1's own example: manipulate a and b in f(x)=a·x+b
 * until the graph passes through two given points). Student-manipulated
 * GeoGebra state (slider positions) is read client-side and the resulting
 * parameter values are sent here to be independently re-checked by
 * substitution — not trusted from the client the way
 * src/lib/geogebra/evaluate.ts's runGeoGebraChecks necessarily is (that one
 * has no choice; checking against the live applet's own construction state
 * can only happen in the applet). Re-deriving the same substitution here,
 * server-side, with compute-engine, closes that gap for any task shaped
 * like this one.
 */
export function validateGraphTaskParameters(
  functionTemplate: string,
  parameterValues: Record<string, number>,
  targetPoints: { x: number; y: number }[],
): boolean {
  if (targetPoints.length === 0) return false;
  let expr;
  try {
    expr = ce().parse(functionTemplate);
    if (!expr.isValid) return false;
  } catch {
    return false;
  }

  const paramSubs: Record<string, BoxedExpression> = {};
  for (const [name, value] of Object.entries(parameterValues)) {
    if (!Number.isFinite(value)) return false;
    paramSubs[name] = ce().number(value);
  }

  return targetPoints.every((point) => {
    if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return false;
    try {
      const withParams = expr.subs(paramSubs);
      const value = withParams.subs({ x: ce().number(point.x) }).N();
      const target = ce().number(point.y);
      return value.isEqual(target);
    } catch {
      return false;
    }
  });
}
