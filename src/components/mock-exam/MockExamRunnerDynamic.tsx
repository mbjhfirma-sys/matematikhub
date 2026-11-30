"use client";

import dynamic from "next/dynamic";

// Same reason as OpgaveloeserRunnerDynamic.tsx — MockExamRunner.tsx imports
// mathlive's MathfieldElement at module scope, which breaks SSR; this
// client wrapper is what lets a Server Component page defer it safely.
export const MockExamRunner = dynamic(() => import("./MockExamRunner").then((m) => m.MockExamRunner), { ssr: false });
