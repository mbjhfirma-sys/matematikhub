import type { GeoGebraApi } from "@/components/geogebra/GeoGebraApplet";

/**
 * Runs each check expression through the live applet and requires all to be
 * true. Evaluation happens against the applet's own construction state, so
 * it can only run client-side — there is no server-side GeoGebra engine to
 * independently re-verify against.
 */
export function runGeoGebraChecks(api: GeoGebraApi, checks: string[]): boolean {
  return checks.every((check, i) => {
    const varName = `__check_${i}`;
    api.evalCommand(`${varName}=(${check})`);
    return api.getValue(varName) === 1;
  });
}
