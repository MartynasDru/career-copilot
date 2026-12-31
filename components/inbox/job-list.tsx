import type { InboxJob } from "@/lib/database/inbox";
import { JobLink } from "./job-link";

type JobListProps = {
  jobs: InboxJob[];
  openJobId: number;
};

export function JobList({ jobs, openJobId }: JobListProps) {
  return (
    <ul className="space-y-1 p-2">
      {jobs.map((job) => (
        <li key={job.id}>
          <JobLink
            jobId={job.id}
            aria-current={job.id === openJobId ? "true" : undefined}
            // A phone never shows the list and the open job together, so there
            // is nothing to mark.
            className="block rounded-lg px-3 py-2.5 hover:bg-control md:aria-current:bg-control"
          >
            <span className="block font-medium">{job.title}</span>
            <span className="block text-sm text-muted">
              {job.company} · {job.location}
            </span>
          </JobLink>
        </li>
      ))}
    </ul>
  );
}
