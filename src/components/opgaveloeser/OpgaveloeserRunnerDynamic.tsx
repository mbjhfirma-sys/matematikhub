"use client";

import dynamic from "next/dynamic";

// mathlive's SSR bundle doesn't export MathfieldElement, which
// OpgaveloeserRunner.tsx imports at module scope — a Server Component page
// can't pass `{ssr:false}` to next/dynamic itself (Next.js only allows that
// from a Client Component), so this thin client wrapper exists purely to
// hold that option. Confirmed necessary by a real crash: the same gap in
// the Lessons system's math-field components took down the entire app's "/"
// route, not just the pages that use them.
export const OpgaveloeserRunner = dynamic(
  () => import("./OpgaveloeserRunner").then((m) => m.OpgaveloeserRunner),
  { ssr: false },
);
