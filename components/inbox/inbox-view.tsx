"use client"; // Runs in the browser, so a job opens without waiting for the server.

import type { ReactNode } from "react";
import type { InboxJob } from "@/lib/database/inbox";
import { useSelectedJob } from "../shared/hooks/use-selected-job";
import { JobDetails } from "../shared/job-details";
import { JobList } from "../shared/job-list";
import { SplitView } from "../shared/split-view";
import { getJobAddress } from "../shared/utils";
import { GradeBar } from "./grade-bar";

const PAGE = "/";

type InboxViewProps = {
  jobs: InboxJob[];
  /** Messages above the list, e.g. "Looking for new jobs…". */
  children: ReactNode;
};

export function InboxView({ jobs, children }: InboxViewProps) {
  const { selectedJob, isDefaultJob, selectNextJob } = useSelectedJob(
    jobs,
    PAGE,
  );

  return (
    <SplitView
      title="Inbox"
      headerExtra={
        // Only on a phone. On a computer, the number is in the menu.
        jobs.length > 0 && (
          <p className="text-sm text-accent md:hidden">
            {jobs.length} to grade
          </p>
        )
      }
      list={
        <>
          {children}
          {selectedJob && (
            <JobList
              jobs={jobs.map((job) => ({
                ...job,
                href: getJobAddress(PAGE, job.id),
              }))}
              selectedHref={getJobAddress(PAGE, selectedJob.id)}
            />
          )}
        </>
      }
    >
      {selectedJob && (
        <JobDetails
          key={selectedJob.id} // a new job starts at the top, with an empty reason
          job={selectedJob}
          backTo={{ label: "Inbox", href: PAGE }}
          isFullScreenOnPhone={!isDefaultJob}
        >
          <GradeBar jobId={selectedJob.id} onGraded={selectNextJob} />
        </JobDetails>
      )}
    </SplitView>
  );
}
