import type { GeoGebraApi } from "@/components/geogebra/GeoGebraApplet";

/**
 * Runs each check expression through the live applet and requires all to be
 * true. Evaluation happens against the applet's own construction state, so
 * it can only run client-side — there is no server-side GeoGebra engine to
 * independently re-verify against.
 *
 * The variable name must not start with an underscore — confirmed by
 * testing: GeoGebra's evalCommand silently treats a leading "__" as
 * invalid (likely reserved for its own subscript notation) and the
 * assignment reads back as 0/false regardless of whether the check itself
 * is true. This function had exactly that bug (`__check_${i}`) before —
 * it had no callers yet, so it had never visibly failed, but every check
 * run through it would have silently read as false.
 */
export function runGeoGebraChecks(api: GeoGebraApi, checks: string[]): boolean {
  return checks.every((check, i) => {
    const varName = `ggbCheck${i}`;
    api.evalCommand(`${varName}=(${check})`);
    return api.getValue(varName) === 1;
  });
}
