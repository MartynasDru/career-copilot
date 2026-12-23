"use client";

import { useState } from "react";
import type { FakeGrade } from "./fake-jobs";
import { usePlayground } from "./playground-state";

const filters = ["All", "Saved", "Not a fit"] as const;

/** The graded jobs. Each design colours it through CSS variables. */
export function GradedList() {
  const { grades } = usePlayground();
  const [filter, setFilter] = useState<(typeof filters)[number]>("All");
  const shown = grades.filter(
    ({ relevant }) => filter === "All" || relevant === (filter === "Saved"),
  );

  return (
    <section className="pg-graded">
      <div className="pg-graded-top">
        <h2>Graded jobs</h2>
        <div className="pg-filters">
          {filters.map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={name === filter}
              onClick={() => setFilter(name)}
            >
              {name}
            </button>
          ))}
        </div>
      </div>
      {shown.length === 0 ? (
        <p>No jobs here yet.</p>
      ) : (
        <ul className="pg-graded-list">
          {shown.map((grade) => (
            <GradedItem key={grade.job.id} grade={grade} />
          ))}
        </ul>
      )}
    </section>
  );
}

function GradedItem({ grade }: { grade: FakeGrade }) {
  const { changeGrade, deleteJob } = usePlayground();
  const { job, relevant, reason, takenDown } = grade;

  return (
    <li>
      <div data-taken-down={takenDown}>
        <h3>{job.title}</h3>
        <p>
          {job.company}, {job.location}
        </p>
        <p>
          <strong data-relevant={relevant}>
            {relevant ? "Saved" : "Not a fit"}
          </strong>
          {reason && `: ${reason}`}
        </p>
        {takenDown && <p>This ad was taken down.</p>}
      </div>
      <div className="pg-graded-actions">
        <button type="button" onClick={() => changeGrade(job.id, !relevant)}>
          {relevant ? "Change to not relevant" : "Change to relevant"}
        </button>
        <button
          type="button"
          onClick={() => {
            if (window.confirm(`Delete "${job.title}"? It won't come back.`)) {
              deleteJob(job.id);
            }
          }}
        >
          Delete
        </button>
      </div>
    </li>
  );
}
