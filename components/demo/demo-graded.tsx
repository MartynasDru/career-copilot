"use client"; // Runs in the browser, because the demo's jobs live only there.

import { GradedView } from "../graded-jobs/graded-view";
import { useDemoData } from "./hooks/use-demo-data";
import { DEMO_GRADED_PAGE } from "./utils";

export function DemoGraded() {
  const { gradedJobs } = useDemoData();

  return (
    <GradedView jobs={gradedJobs} userAddedJobs={[]} page={DEMO_GRADED_PAGE} />
  );
}
