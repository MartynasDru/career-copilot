"use client"; // Runs in the browser, so a job opens without waiting for the server.

import type { ReactNode } from "react";
import type { InboxJob } from "@/lib/database/inbox";
import { useSelectedJob } from "../shared/hooks/use-selected-job";
import { JobDetails } from "../shared/job-details";
import { JobList } from "../shared/job-list";
import { SplitView } from "../shared/split-view";
import { getJobAddress } from "../shared/utils";
import { GradeBar } from "./grade-bar";

type InboxViewProps = {
  jobs: InboxJob[];
  /** The address of the page. The demo has its own. */
  page?: string;
  /** Messages above the list, e.g. "Looking for new jobs…". */
  children: ReactNode;
};

export function InboxView({ jobs, page = "/", children }: InboxViewProps) {
  const { selectedJob, isDefaultJob, selectNextJob } = useSelectedJob(
    jobs,
    page,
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
                href: getJobAddress(page, job.id),
              }))}
              selectedHref={getJobAddress(page, selectedJob.id)}
            />
          )}
        </>
      }
    >
      {selectedJob && (
        <JobDetails
          key={selectedJob.id} // a new job starts at the top, with an empty reason
          job={selectedJob}
          backTo={{ label: "Inbox", href: page }}
          isFullScreenOnPhone={!isDefaultJob}
        >
          <GradeBar jobId={selectedJob.id} onGraded={selectNextJob} />
        </JobDetails>
      )}
    </SplitView>
  );
}
