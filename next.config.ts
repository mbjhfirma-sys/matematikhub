import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Lets the isolated e2e dev server (playwright.e2e-isolated.config.ts)
  // build into a separate directory — Next's dev-server lock file lives
  // inside distDir, keyed by cwd rather than port, so without this a second
  // `next dev` instance refuses to start while the normal one is running.
  distDir: process.env.NEXT_DIST_DIR || ".next",
};

export default nextConfig;
