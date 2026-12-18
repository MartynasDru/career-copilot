import { relations } from "drizzle-orm/relations";
import { users, answers, jobs } from "./schema";

export const answersRelations = relations(answers, ({ one }) => ({
  user: one(users, {
    fields: [answers.userId],
    references: [users.id],
  }),
  job: one(jobs, {
    fields: [answers.jobId],
    references: [jobs.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  answers: many(answers),
}));

export const jobsRelations = relations(jobs, ({ many }) => ({
  answers: many(answers),
}));
