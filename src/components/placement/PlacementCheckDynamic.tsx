"use client";

import dynamic from "next/dynamic";

// Same reason as OpgaveloeserRunnerDynamic.tsx — PlacementCheck.tsx imports
// mathlive's MathfieldElement at module scope, which breaks SSR; this
// client wrapper is what lets a Server Component page defer it safely.
export const PlacementCheck = dynamic(() => import("./PlacementCheck").then((m) => m.PlacementCheck), { ssr: false });
