import type { InboxJob } from "@/lib/database/inbox";
import { CompanyLetter } from "./company-letter";
import { JobLink } from "./job-link";

type JobListProps = {
  jobs: InboxJob[];
  selectedJobId: number;
};

export function JobList({ jobs, selectedJobId }: JobListProps) {
  return (
    <ul className="space-y-1 p-2">
      {jobs.map((job) => (
        <li key={job.id}>
          <JobLink
            jobId={job.id}
            aria-current={job.id === selectedJobId ? "true" : undefined}
            // A phone never shows the list and the selected job together, so there
            // is nothing to mark.
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-control md:aria-current:bg-control"
          >
            <CompanyLetter company={job.company} />
            <span>
              <span className="block font-medium">{job.title}</span>
              <span className="block text-sm text-muted">
                {job.company} · {job.location}
              </span>
            </span>
          </JobLink>
        </li>
      ))}
    </ul>
  );
}
