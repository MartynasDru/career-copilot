import type { GradedJob } from "@/lib/database/grades";
import type { UserAddedJob } from "@/lib/database/user-added-jobs";

export type ShownJob = ReturnType<typeof combineJobs>[number];

/** Puts graded feed jobs and user-added jobs in one list, last graded or added first. */
export function combineJobs(jobs: GradedJob[], userAddedJobs: UserAddedJob[]) {
  return [
    ...jobs.map(({ id, gradedAt, takenDownAt, ...job }) => ({
      ...job,
      id: String(id),
      databaseId: id,
      isUserAdded: false,
      isTakenDown: takenDownAt !== null,
      date: gradedAt,
    })),
    ...userAddedJobs.map(({ id, addedAt, ...job }) => ({
      ...job,
      // The two kinds are in different tables, so their numbers can be the same.
      id: `added-${id}`,
      databaseId: id,
      isUserAdded: true,
      isTakenDown: false, // the app can't tell
      date: addedAt,
      relevant: true, // the user only adds jobs they like
      location: null,
      salary: null,
      matchingSkills: [], // these skills were never compared with the CV
      neutralSummary: null,
    })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));
}
