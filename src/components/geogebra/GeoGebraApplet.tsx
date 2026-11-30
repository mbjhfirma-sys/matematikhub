"use client";

import { useEffect, useId, useRef } from "react";

const DEPLOYGGB_SRC = "https://www.geogebra.org/apps/deployggb.js";

export type GeoGebraApi = {
  evalCommand: (cmd: string) => boolean;
  getValue: (name: string) => number;
  getXcoord: (name: string) => number;
  getYcoord: (name: string) => number;
  // Native applet methods, not evalCommand strings — confirmed by testing:
  // "SetCoordSystem(...)" and "SetColor(...)" as command strings are both
  // rejected ("Unknown command"), but the applet object exposes both as
  // direct methods.
  setCoordSystem: (xMin: number, xMax: number, yMin: number, yMax: number) => void;
  setColor: (objName: string, red: number, green: number, blue: number) => void;
  // Also a native method, not an evalCommand string — points/segments
  // created via evalCommand default to hidden labels, confirmed by testing
  // (a fresh Polygon(A,B,C)'s own auto-named side segments a/b/c all come
  // back getLabelVisible()===false), so anything whose diagram needs to
  // name its points or sides (Triangle Explorer) must call this explicitly.
  setLabelVisible: (objName: string, visible: boolean) => void;
};

declare global {
  interface Window {
    GGBApplet?: new (
      params: Record<string, unknown>,
      useBrowserForJS: boolean,
    ) => { inject: (containerId: string) => void };
  }
}

let scriptLoadPromise: Promise<void> | null = null;

function loadGeoGebraScript(): Promise<void> {
  if (typeof window !== "undefined" && window.GGBApplet) {
    return Promise.resolve();
  }
  if (!scriptLoadPromise) {
    scriptLoadPromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = DEPLOYGGB_SRC;
      script.async = true;
      script.onload = () => resolve();
      script.onerror = () =>
        reject(new Error("Kunne ikke indlæse GeoGebra."));
      document.head.appendChild(script);
    });
  }
  return scriptLoadPromise;
}

export function GeoGebraApplet({
  appName,
  setupCommands,
  onReady,
  width = 600,
  height = 400,
  // Most constructions don't start at the origin or fit GeoGebra's default
  // window — set explicitly rather than leaving students to pan/zoom to
  // find the construction (confirmed necessary by screenshot while
  // authoring the first real interactive_explore lesson content).
  viewBounds,
  showAlgebraInput = true,
  colors,
  perspective,
}: {
  appName: string;
  setupCommands: string[];
  onReady?: (api: GeoGebraApi) => void;
  width?: number;
  height?: number;
  viewBounds?: [xMin: number, xMax: number, yMin: number, yMax: number];
  showAlgebraInput?: boolean;
  // "G" gives a graphics-only view (no algebra/CAS panel at all) regardless
  // of appName — showAlgebraInput alone only toggles the input row within
  // whichever panel is already shown, confirmed by testing. Omit to keep
  // appName's own default perspective.
  perspective?: string;
  // Object name -> RGB (0-255 each). Color is set after setupCommands run,
  // the same way viewBounds is applied, since SetColor(...) as an
  // evalCommand string doesn't exist (see the GeoGebraApi comment above).
  colors?: Record<string, [red: number, green: number, blue: number]>;
}) {
  const rawId = useId().replace(/[^a-zA-Z0-9]/g, "");
  const containerId = `ggb-${rawId}`;
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    const container = containerRef.current;

    loadGeoGebraScript().then(() => {
      if (cancelled || !containerRef.current || !window.GGBApplet) return;

      const applet = new window.GGBApplet(
        {
          appName,
          ...(perspective ? { perspective } : {}),
          width,
          height,
          showToolBar: appName !== "evaluator",
          showAlgebraInput,
          showMenuBar: false,
          // Without this, the algebra input can auto-focus on load and pop
          // open GeoGebra's on-screen math keyboard, covering most of a
          // small embedded applet — confirmed by screenshot while authoring
          // the first real interactive_explore lesson content.
          showKeyboard: false,
          appletOnLoad: (api: GeoGebraApi) => {
            if (cancelled) return;
            for (const cmd of setupCommands) {
              api.evalCommand(cmd);
            }
            if (viewBounds) api.setCoordSystem(...viewBounds);
            if (colors) {
              for (const [objName, [r, g, b]] of Object.entries(colors)) {
                api.setColor(objName, r, g, b);
              }
            }
            onReady?.(api);
          },
        },
        true,
      );
      applet.inject(containerId);
    });

    return () => {
      cancelled = true;
      if (container) {
        container.innerHTML = "";
      }
    };
    // Intentional mount/unmount-only effect: containerId is stable for the
    // component's lifetime, and re-injecting on every prop change would
    // recreate the whole applet instead of just updating it.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [containerId]);

  return <div id={containerId} ref={containerRef} />;
}
