import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // QA builds go to their own folder (npm run build:qa -> .next-qa), so a build never overwrites the .next that the
  // user's running preview serves from. Plain `next dev` / `next build` keep using .next.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Stop `next dev` from appending blocks to the shared AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
