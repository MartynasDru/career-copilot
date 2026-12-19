import { drizzle } from "drizzle-orm/node-postgres";

/** The connection to our database. All queries go through it. */
export const db = drizzle(process.env.DATABASE_URL!);
