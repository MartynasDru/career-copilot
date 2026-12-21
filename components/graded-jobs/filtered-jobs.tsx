"use client"; // Runs in the browser, because the filters react to clicks.

import { useState } from "react";
import type { GradedJob } from "@/lib/database/grades";
import { Button } from "../shared/button";
import { GradedJobCard } from "./graded-job-card";

const filters = ["All", "Saved", "Not a fit"] as const;

export function FilteredJobs({ jobs }: { jobs: GradedJob[] }) {
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");

  const shownJobs = jobs.filter(
    (job) => filter === "All" || job.relevant === (filter === "Saved"),
  );

  return (
    <section className="mt-10 space-y-4">
      <h2 className="text-xl font-semibold">Graded jobs</h2>
      <div className="flex flex-wrap gap-2 text-sm">
        {filters.map((name) => (
          <Button
            key={name}
            onClick={() => setFilter(name)}
            aria-pressed={name === filter} // tells screen readers which one is on
            className="aria-pressed:bg-foreground aria-pressed:text-background"
          >
            {name}
          </Button>
        ))}
      </div>
      {shownJobs.length === 0 ? (
        <p>No jobs here yet.</p>
      ) : (
        <ul className="space-y-3">
          {shownJobs.map((job) => (
            <GradedJobCard key={job.id} job={job} />
          ))}
        </ul>
      )}
    </section>
  );
}
