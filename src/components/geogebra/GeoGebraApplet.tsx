"use client";

import { useEffect, useId, useRef } from "react";

const DEPLOYGGB_SRC = "https://www.geogebra.org/apps/deployggb.js";

export type GeoGebraApi = {
  evalCommand: (cmd: string) => boolean;
  getValue: (name: string) => number;
  getXcoord: (name: string) => number;
  getYcoord: (name: string) => number;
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
}: {
  appName: string;
  setupCommands: string[];
  onReady?: (api: GeoGebraApi) => void;
  width?: number;
  height?: number;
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
          width,
          height,
          showToolBar: appName !== "evaluator",
          showAlgebraInput: true,
          showMenuBar: false,
          appletOnLoad: (api: GeoGebraApi) => {
            if (cancelled) return;
            for (const cmd of setupCommands) {
              api.evalCommand(cmd);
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
