"use client";

import dynamic from "next/dynamic";

// Same reason as OpgaveloeserRunnerDynamic.tsx — RoundRunner.tsx imports
// mathlive's MathfieldElement at module scope, which breaks SSR; this
// client wrapper is what lets a Server Component page defer it safely.
export const RoundRunner = dynamic(() => import("./RoundRunner").then((m) => m.RoundRunner), { ssr: false });
