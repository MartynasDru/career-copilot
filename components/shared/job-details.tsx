import { ChevronLeft } from "lucide-react";
import type { ReactNode } from "react";
import { JobLink } from "./job-link";
import { OpenAdLink } from "./open-ad-link";
import { SkillPill } from "./skill-pill";

type JobDetailsProps = {
  job: {
    title: string;
    company: string;
    location: string | null;
    url: string;
    salary: string | null;
    skills: string[];
    matchingSkills: string[];
    neutralSummary: string | null;
  };
  /** The page a phone goes back to, e.g. "Inbox" at "/". */
  backTo: { label: string; href: string };
  /** On a phone, shows the job over the whole screen. Otherwise only a computer shows it. */
  isFullScreenOnPhone: boolean;
  /** Shown below the job, e.g. the grade buttons. */
  children: ReactNode;
};

export function JobDetails({
  job,
  backTo,
  isFullScreenOnPhone,
  children,
}: JobDetailsProps) {
  return (
    <article
      // The layout looks for this mark, to hide the menu and the list on a phone.
      data-full-screen={isFullScreenOnPhone || undefined}
      // The scroll padding stops the reason field from hiding behind the grade
      // buttons when the keyboard moves to it.
      className={`flex min-w-0 flex-1 flex-col overflow-y-auto md:scroll-pb-24 max-md:visible max-md:fixed max-md:inset-0 max-md:overscroll-contain max-md:bg-surface ${
        isFullScreenOnPhone ? "" : "max-md:hidden"
      }`}
    >
      <div className="p-5 md:px-9 md:pt-9 md:pb-6">
        <div className="-mt-3 mb-2 md:hidden">
          <JobLink
            href={backTo.href}
            className="inline-flex min-h-11 items-center gap-1 text-sm text-muted hover:text-foreground"
          >
            <ChevronLeft className="size-4" />
            {backTo.label}
          </JobLink>
        </div>
        <h2 className="text-job-title-phone font-semibold md:text-job-title">
          {job.title}
        </h2>
        <div className="mt-3">
          <OpenAdLink url={job.url} />
        </div>
        <dl className="mt-6 space-y-3 text-sm">
          <Detail name="Company">{job.company}</Detail>
          {job.location && <Detail name="Location">{job.location}</Detail>}
          {job.salary && <Detail name="Salary">{job.salary}</Detail>}
          {job.skills.length > 0 && (
            <Detail name="Skills">
              <ul className="flex flex-wrap gap-2">
                {/* A Set drops repeated names, in case Claude lists a skill twice. */}
                {[...new Set(job.skills)].map((skill) => (
                  <SkillPill
                    key={skill}
                    name={skill}
                    isMine={job.matchingSkills.includes(skill)}
                  />
                ))}
              </ul>
            </Detail>
          )}
        </dl>
        {job.neutralSummary && (
          <p className="mt-6 max-w-prose">{job.neutralSummary}</p>
        )}
      </div>
      {children}
    </article>
  );
}

function Detail({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div className="flex">
      <dt className="w-24 shrink-0 text-muted">{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}
