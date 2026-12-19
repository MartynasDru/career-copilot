import { defineConfig } from "drizzle-kit";

// Next.js reads .env.local by itself, but drizzle-kit doesn't.
process.loadEnvFile(".env.local");

export default defineConfig({
  dialect: "postgresql",
  schema: "./drizzle/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
