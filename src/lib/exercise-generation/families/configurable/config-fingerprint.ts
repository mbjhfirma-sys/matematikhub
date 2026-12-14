/**
 * Data-driven exercise authoring pilot §2/§4 — serializes an arbitrary
 * configuration object into a string that changes whenever ANY of its
 * fields change, function-valued fields included. `JSON.stringify` alone
 * silently drops functions, and a function's own `.toString()` returns
 * its SOURCE TEXT only — identical for every call built from the same
 * generic template, regardless of what data each call's closure actually
 * captured. Neither is enough on its own for a configurable-family
 * factory's wording/misconception functions (`linear-relation-
 * template.ts`'s own `config.wording.*`): those ARE the content a review
 * certifies, and two configs built from the same factory share the exact
 * same wrapper source. This fingerprints the config's own DATA (ranges,
 * notation, rounding, ...) via JSON and its own FUNCTIONS via source
 * text, recursively, so a change to either moves the result.
 */
function fingerprintValue(value: unknown): unknown {
  if (typeof value === "function") return value.toString();
  if (Array.isArray(value)) return value.map(fingerprintValue);
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value as Record<string, unknown>).map(([key, v]) => [key, fingerprintValue(v)]));
  }
  return value;
}

export function configContentFingerprint(config: unknown): string {
  return JSON.stringify(fingerprintValue(config));
}
