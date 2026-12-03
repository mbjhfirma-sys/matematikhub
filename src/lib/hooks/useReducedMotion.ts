"use client";

import { useEffect, useState } from "react";

/**
 * Reads the user's OS/browser-level "prefers-reduced-motion" setting —
 * shared by every teaching activity that adds genuine temporal animation
 * (master prompt §24: "Support ... Reduced-motion preferences"), so an
 * animated component can default auto-play OFF for a user who has asked
 * their system not to animate things, rather than each activity
 * reimplementing this detection separately. Defaults to false during
 * server rendering (no `window` yet) and updates live if the preference
 * changes while the page stays open.
 */
export function useReducedMotion(): boolean {
  // Lazy initializer reads the live preference at mount time, so the
  // effect below only ever needs to SUBSCRIBE to future changes — never
  // call setState synchronously from the effect body itself.
  const [prefersReduced, setPrefersReduced] = useState(() => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const listener = (event: MediaQueryListEvent) => setPrefersReduced(event.matches);
    query.addEventListener("change", listener);
    return () => query.removeEventListener("change", listener);
  }, []);

  return prefersReduced;
}
