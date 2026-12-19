import {
  pgTable,
  integer,
  text,
  timestamp,
  unique,
  foreignKey,
  boolean,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable("users", {
  id: integer().primaryKey().generatedAlwaysAsIdentity({
    name: "users_id_seq",
    startWith: 1,
    increment: 1,
    minValue: 1,
    maxValue: 2147483647,
    cache: 1,
  }),
  name: text().notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

/** The companies whose jobs we fetch. Shared by all users, so there is no user_id. */
export const companies = pgTable("companies", {
  id: integer().primaryKey().generatedAlwaysAsIdentity({
    name: "companies_id_seq",
    startWith: 1,
    increment: 1,
    minValue: 1,
    maxValue: 2147483647,
    cache: 1,
  }),
  // Jobs are saved under this name, so two companies can't share one.
  name: text().notNull().unique("companies_name_key"),
  board: text({ enum: ["greenhouse", "ashby"] }).notNull(),
  /** The company's name in its job board links, e.g. "bluefox". */
  boardId: text("board_id").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
    .default(sql`CURRENT_TIMESTAMP`)
    .notNull(),
});

export const jobs = pgTable(
  "jobs",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity({
      name: "jobs_id_seq",
      startWith: 1,
      increment: 1,
      minValue: 1,
      maxValue: 2147483647,
      cache: 1,
    }),
    company: text().notNull(),
    title: text().notNull(),
    location: text().notNull(),
    url: text().notNull(),
    adText: text("ad_text").notNull(),
    externalId: text("external_id").notNull(),
    salary: text(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    unique("jobs_company_external_id_key").on(table.externalId, table.company),
  ],
);

export const answers = pgTable(
  "answers",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity({
      name: "answers_id_seq",
      startWith: 1,
      increment: 1,
      minValue: 1,
      maxValue: 2147483647,
      cache: 1,
    }),
    userId: integer("user_id").notNull(),
    jobId: integer("job_id").notNull(),
    reason: text().notNull(),
    neutralSummary: text("neutral_summary").notNull(),
    skills: text().array().notNull(),
    matchingSkills: text("matching_skills").array().notNull(),
    failedChecks: text("failed_checks").array().notNull(),
    relevant: boolean().notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "answers_user_id_fkey",
    }),
    foreignKey({
      columns: [table.jobId],
      foreignColumns: [jobs.id],
      name: "answers_job_id_fkey",
    }),
    unique("answers_user_id_job_id_key").on(table.userId, table.jobId),
  ],
);
