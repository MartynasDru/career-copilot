import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These two stop `next dev` from writing its own AGENTS.md; our rules live in CLAUDE.md.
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
