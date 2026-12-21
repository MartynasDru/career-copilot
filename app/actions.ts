"use server";

// The browser can call the functions in this file. Next.js turns each one into
// a web address, so anyone could send wrong values. That's why zod checks them.

import { refresh } from "next/cache";
import { z } from "zod";
import { deleteGradedJob, saveGrade } from "../lib/database/grades";
import { getOwnerId } from "../lib/database/users";

const JobId = z.int().positive();

const Grade = z.object({
  relevant: z.boolean(),
  // An empty box means no reason.
  reason: z
    .string()
    .trim()
    .transform((text) => text || null),
});

/** Saves or changes the user's grade, then shows the updated page. */
export async function gradeJob(jobId: number, grade: z.input<typeof Grade>) {
  const id = JobId.parse(jobId);
  const checkedGrade = Grade.parse(grade);

  await saveGrade(await getOwnerId(), id, checkedGrade);
  refresh();
}

/** Takes a graded job off the list for good, then shows the updated page. */
export async function deleteJob(jobId: number) {
  const id = JobId.parse(jobId);

  await deleteGradedJob(await getOwnerId(), id);
  refresh();
}
