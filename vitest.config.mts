import { defineConfig } from "vitest/config";

export default defineConfig({
  // Lets tests load files that use the "@/" shortcut from tsconfig.json.
  resolve: { tsconfigPaths: true },
});
