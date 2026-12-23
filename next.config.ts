import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // These two stop `next dev` from writing its own AGENTS.md; our rules live in AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // Lets a phone on the home Wi-Fi open the dev server.
  allowedDevOrigins: ["192.168.*.*"],
  // The dev badge would cover the grade buttons on a phone. Errors still show.
  devIndicators: false,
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
