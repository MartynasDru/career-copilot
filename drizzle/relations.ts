import { relations } from "drizzle-orm/relations";
import { users, claudeVerdicts, jobs } from "./schema";

export const claudeVerdictsRelations = relations(claudeVerdicts, ({ one }) => ({
  user: one(users, {
    fields: [claudeVerdicts.userId],
    references: [users.id],
  }),
  job: one(jobs, {
    fields: [claudeVerdicts.jobId],
    references: [jobs.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  claudeVerdicts: many(claudeVerdicts),
}));

export const jobsRelations = relations(jobs, ({ many }) => ({
  claudeVerdicts: many(claudeVerdicts),
}));
