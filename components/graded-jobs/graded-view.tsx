"use client"; // Runs in the browser, because the filters react to clicks.

import { Plus } from "lucide-react";
import { useContext, useState } from "react";
import type { GradedJob } from "@/lib/database/grades";
import type { UserAddedJob } from "@/lib/database/user-added-jobs";
import { Button } from "../shared/button";
import { DemoContext } from "../shared/demo-context";
import { useSelectedJob } from "../shared/hooks/use-selected-job";
import { JobDetails } from "../shared/job-details";
import { JobList } from "../shared/job-list";
import { SplitView } from "../shared/split-view";
import { getJobAddress } from "../shared/utils";
import { AddAdForm } from "./add-ad-form";
import { SavedGrade } from "./saved-grade";
import { combineJobs, type ShownJob } from "./utils";

const JOBS_PER_STEP = 20;
// Enough examples for Claude to start seeing what the user likes.
const SUGGESTED_JOBS = 3;

const filters = ["Relevant", "Not relevant", "All"] as const;
type Filter = (typeof filters)[number];

function isInFilter(relevant: boolean, filter: Filter) {
  return filter === "All" || relevant === (filter === "Relevant");
}

type GradedViewProps = {
  jobs: GradedJob[];
  userAddedJobs: UserAddedJob[];
  /** The address of the page. The demo has its own. */
  page?: string;
};

export function GradedView({
  jobs,
  userAddedJobs,
  page = "/graded",
}: GradedViewProps) {
  // Reading an ad costs money, so the demo has no "Add ad" button.
  const canAddAds = useContext(DemoContext) === null;
  const [filter, setFilter] = useState<Filter>("Relevant");
  const [listLength, setListLength] = useState(JOBS_PER_STEP);
  const [isAdding, setIsAdding] = useState(false);
  const [addedTitle, setAddedTitle] = useState<string | null>(null);

  const allJobs = combineJobs(jobs, userAddedJobs);
  const relevantCount = allJobs.filter((job) => job.relevant).length;
  const filteredJobs = allJobs.filter((job) =>
    isInFilter(job.relevant, filter),
  );
  const { selectedJob, isDefaultJob, selectNextJob } = useSelectedJob(
    filteredJobs,
    page,
  );

  // The list always reaches the selected job, e.g. when the 21st opens after
  // the 20th is deleted.
  const listedJobs = filteredJobs.slice(
    0,
    Math.max(listLength, filteredJobs.indexOf(selectedJob) + 1),
  );

  function changeFilter(newFilter: Filter) {
    setFilter(newFilter);
    setListLength(JOBS_PER_STEP);
  }

  function toggleForm() {
    setIsAdding(!isAdding);
    setAddedTitle(null);
  }

  function showAddedAd(title: string) {
    setIsAdding(false);
    setAddedTitle(title);
    changeFilter("Relevant");
  }

  return (
    <SplitView
      title="Graded"
      headerExtra={
        canAddAds && (
          <Button onClick={toggleForm} className="flex items-center gap-2">
            {isAdding ? (
              "Cancel"
            ) : (
              <>
                <Plus className="size-4" />
                Add ad
              </>
            )}
          </Button>
        )
      }
      list={
        <>
          {canAddAds && relevantCount < SUGGESTED_JOBS && (
            <p className="px-5 pt-5 text-sm">
              Tip: add {SUGGESTED_JOBS} job ads you like, as examples of what
              fits you. Relevant so far: {relevantCount}.
            </p>
          )}
          {isAdding && (
            <div className="px-3 pt-3">
              <AddAdForm onSaved={showAddedAd} />
            </div>
          )}
          {addedTitle && (
            <p role="status" className="px-5 pt-5 text-sm">
              Job ad added: <strong>{addedTitle}</strong>
            </p>
          )}
          <div className="flex flex-wrap gap-1 px-3 pt-3">
            {filters.map((name) => (
              <Button
                key={name}
                look="quiet"
                onClick={() => changeFilter(name)}
                aria-pressed={name === filter} // tells screen readers which one is on
                className="aria-pressed:bg-control aria-pressed:text-foreground"
              >
                {name}
              </Button>
            ))}
          </div>
          {selectedJob ? (
            <JobList
              jobs={listedJobs.map((job) => ({
                href: getJobAddress(page, job.id),
                title: job.title,
                company: job.company,
                location: job.location ?? "Added by you",
                isMuted: job.isTakenDown,
                status: <Status job={job} />,
              }))}
              selectedHref={getJobAddress(page, selectedJob.id)}
            />
          ) : (
            <p className="px-5 pt-5">No jobs here yet.</p>
          )}
          {listedJobs.length < filteredJobs.length && (
            <div className="px-5 pt-1 pb-5">
              <Button
                onClick={() => setListLength(listedJobs.length + JOBS_PER_STEP)}
              >
                Show more
              </Button>
            </div>
          )}
        </>
      }
    >
      {selectedJob && (
        <JobDetails
          key={selectedJob.id} // a new job starts at the top, with its form closed
          job={selectedJob}
          backTo={{ label: "Graded", href: page }}
          isFullScreenOnPhone={!isDefaultJob}
        >
          <SavedGrade
            job={selectedJob}
            onRegraded={(relevant) => {
              // The job leaves this list, so show the next one.
              if (!isInFilter(relevant, filter)) selectNextJob();
            }}
            onDeleted={selectNextJob}
          />
        </JobDetails>
      )}
    </SplitView>
  );
}

function Status({ job }: { job: ShownJob }) {
  if (job.isTakenDown) {
    return (
      <span className="text-muted">
        {job.relevant ? "Relevant" : "Not relevant"} · Ad taken down
      </span>
    );
  }

  return job.relevant ? (
    <span className="text-positive">Relevant</span>
  ) : (
    <span className="text-muted">Not relevant</span>
  );
}
