"use client"; // Runs in the browser, because the filters react to clicks.

import { useState } from "react";
import type { UserAddedJob } from "@/lib/database/user-added-jobs";
import type { GradedJob } from "@/lib/database/grades";
import { Button } from "../shared/button";
import { AddAdForm } from "./add-ad-form";
import { UserAddedJobCard } from "./user-added-job-card";
import { GradedJobCard } from "./graded-job-card";

const filters = ["All", "Saved", "Not a fit"] as const;

// Enough examples for Claude to start seeing what the user likes.
const SUGGESTED_JOBS = 3;

type FilteredJobsProps = {
  jobs: GradedJob[];
  userAddedJobs: UserAddedJob[];
};

export function FilteredJobs({ jobs, userAddedJobs }: FilteredJobsProps) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const [isAdding, setIsAdding] = useState(false);
  const [addedTitle, setAddedTitle] = useState<string | null>(null);

  // A link to a feed job is saved as a graded job, so both lists count.
  const savedCount =
    jobs.filter((job) => job.relevant).length + userAddedJobs.length;

  // Both lists together, last graded or added first.
  const shownCards = [
    ...jobs
      .filter(
        (job) => filter === "All" || job.relevant === (filter === "Saved"),
      )
      .map((job) => ({
        date: job.gradedAt,
        card: <GradedJobCard key={`job-${job.id}`} job={job} />,
      })),
    ...(filter === "Not a fit" ? [] : userAddedJobs).map((job) => ({
      date: job.addedAt,
      card: <UserAddedJobCard key={`user-added-${job.id}`} job={job} />,
    })),
  ].sort((a, b) => (a.date < b.date ? 1 : -1));

  function toggleForm() {
    setIsAdding(!isAdding);
    setAddedTitle(null);
  }

  function showSavedAd(title: string) {
    setIsAdding(false);
    setAddedTitle(title);
    setFilter("Saved");
  }

  return (
    <section className="mt-10 space-y-4">
      <h2 className="text-xl font-semibold">Graded jobs</h2>
      <div className="flex flex-wrap gap-2 text-sm">
        {filters.map((name) => (
          <Button
            key={name}
            look="quiet"
            onClick={() => setFilter(name)}
            aria-pressed={name === filter} // tells screen readers which one is on
            className="aria-pressed:bg-control aria-pressed:text-foreground"
          >
            {name}
          </Button>
        ))}
        <Button
          onClick={toggleForm}
          className="ml-auto" // pushes it to the right, away from the filters
        >
          {isAdding ? "Cancel" : "+ Add ad"}
        </Button>
      </div>
      {savedCount < SUGGESTED_JOBS && (
        <p className="text-sm">
          Tip: add {SUGGESTED_JOBS} job ads you like, as examples of what fits
          you. Saved so far: {savedCount}.
        </p>
      )}
      {isAdding && <AddAdForm onSaved={showSavedAd} />}
      {addedTitle && (
        <p role="status" className="text-sm">
          Job ad added: <strong>{addedTitle}</strong>
        </p>
      )}
      {shownCards.length === 0 ? (
        <p>No jobs here yet.</p>
      ) : (
        <ul className="space-y-3">{shownCards.map(({ card }) => card)}</ul>
      )}
    </section>
  );
}
