import type { ReactNode } from "react";
import { CompanyLetter } from "./company-letter";
import { JobLink } from "./job-link";

type ListedJob = {
  /** The address that opens the job. */
  href: string;
  title: string;
  company: string;
  /** Or where the job came from, e.g. "Added by you". */
  location: string;
  /** A third line, e.g. the grade. */
  status?: ReactNode;
  /** Greys out the title, e.g. for an ad that was taken down. */
  isMuted?: boolean;
};

type JobListProps = {
  jobs: ListedJob[];
  selectedHref: string;
};

export function JobList({ jobs, selectedHref }: JobListProps) {
  return (
    <ul className="space-y-1 p-2">
      {jobs.map((job) => (
        <li key={job.href}>
          <JobLink
            href={job.href}
            aria-current={job.href === selectedHref ? "true" : undefined}
            // A phone never shows the list and the selected job together, so there
            // is nothing to mark.
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 hover:bg-control md:aria-current:bg-control"
          >
            <CompanyLetter company={job.company} />
            <span>
              <span
                className={`block font-medium ${job.isMuted ? "text-muted" : ""}`}
              >
                {job.title}
              </span>
              <span className="block text-sm text-muted">
                {job.company} · {job.location}
              </span>
              {job.status && (
                <span className="block text-sm">{job.status}</span>
              )}
            </span>
          </JobLink>
        </li>
      ))}
    </ul>
  );
}
