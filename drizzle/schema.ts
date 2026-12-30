import {
  pgTable,
  integer,
  text,
  timestamp,
  unique,
  foreignKey,
  boolean,
  date,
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
  /**
   * Google's own id for the user's account, which stays the same even if their
   * email changes. Empty until their first login.
   */
  googleId: text("google_id").unique("users_google_id_key"),
  /** Empty until the user fills in the Profile page. */
  cv: text(),
  /** The "What I'm looking for" text. Empty until the user fills in the Profile page. */
  preferences: text(),
  /** Empty means all companies. Ids of companies no longer in the table are ignored. */
  selectedCompanyIds: integer("selected_company_ids").array(),
  /**
   * When the CV or preferences last changed. Ungraded jobs checked before it need
   * another check. Selecting companies doesn't count.
   */
  profileChangedAt: timestamp("profile_changed_at", {
    withTimezone: true,
    mode: "string",
  }),
  /**
   * The user's local date when a check last finished, e.g. "2026-12-30". Empty
   * before the first one, and after the user selects a new company.
   */
  lastCheckDay: date("last_check_day", { mode: "string" }),
  /**
   * Until this moment one tab or device is running a check step, and the others
   * wait. It passes by itself if the server stops halfway.
   */
  checkLockedUntil: timestamp("check_locked_until", {
    withTimezone: true,
    mode: "string",
  }),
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
    /** When the ad disappeared from the company's feed. Empty while it is open. */
    takenDownAt: timestamp("taken_down_at", {
      withTimezone: true,
      mode: "string",
    }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    unique("jobs_company_external_id_key").on(table.externalId, table.company),
  ],
);

/** What Claude decided in a job check, one per user and job. */
export const claudeVerdicts = pgTable(
  "claude_verdicts",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity({
      name: "claude_verdicts_id_seq",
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
    failedCriteria: text("failed_criteria").array().notNull(),
    relevant: boolean().notNull(),
    /** Claude's picks and some close misses. Once true, it stays true. */
    inInbox: boolean("in_inbox").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "claude_verdicts_user_id_fkey",
    }),
    foreignKey({
      columns: [table.jobId],
      foreignColumns: [jobs.id],
      name: "claude_verdicts_job_id_fkey",
    }),
    unique("claude_verdicts_user_id_job_id_key").on(table.userId, table.jobId),
  ],
);

/** The user's own choice about a job, relevant or not, one per user and job. */
export const grades = pgTable(
  "grades",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity({
      name: "grades_id_seq",
      startWith: 1,
      increment: 1,
      minValue: 1,
      maxValue: 2147483647,
      cache: 1,
    }),
    userId: integer("user_id").notNull(),
    jobId: integer("job_id").notNull(),
    relevant: boolean().notNull(),
    reason: text(),
    gradedAt: timestamp("graded_at", { withTimezone: true, mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    /** Set when the user deletes the ad. The grade stays for learning and the eval. */
    deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "string" }),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "grades_user_id_fkey",
    }),
    foreignKey({
      columns: [table.jobId],
      foreignColumns: [jobs.id],
      name: "grades_job_id_fkey",
    }),
    unique("grades_user_id_job_id_key").on(table.userId, table.jobId),
  ],
);

/**
 * Jobs the user found and added by hand, always relevant. They are kept apart from
 * jobs and grades, so the feeds, the grade count and the eval never include them.
 */
export const userAddedJobs = pgTable(
  "user_added_jobs",
  {
    id: integer().primaryKey().generatedAlwaysAsIdentity({
      name: "user_added_jobs_id_seq",
      startWith: 1,
      increment: 1,
      minValue: 1,
      maxValue: 2147483647,
      cache: 1,
    }),
    userId: integer("user_id").notNull(),
    title: text().notNull(),
    company: text().notNull(),
    url: text().notNull(),
    adText: text("ad_text").notNull(),
    skills: text().array().notNull(),
    /** What the user liked about the job. */
    reason: text(),
    addedAt: timestamp("added_at", { withTimezone: true, mode: "string" })
      .default(sql`CURRENT_TIMESTAMP`)
      .notNull(),
    /** Set when the user deletes the job. It stays for learning. */
    deletedAt: timestamp("deleted_at", { withTimezone: true, mode: "string" }),
  },
  (table) => [
    foreignKey({
      columns: [table.userId],
      foreignColumns: [users.id],
      name: "user_added_jobs_user_id_fkey",
    }),
    unique("user_added_jobs_user_id_url_key").on(table.userId, table.url),
  ],
);
