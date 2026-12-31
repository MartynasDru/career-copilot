import type { ReactNode } from "react";
import type { InboxJob } from "@/lib/database/inbox";
import { GradeForm } from "../shared/grade-form";
import { OpenAdLink } from "../shared/open-ad-link";
import { JobLink } from "./job-link";
import { SkillPill } from "./skill-pill";

type OpenJobProps = {
  job: InboxJob;
  /** On a phone, shows the job over the whole screen. Otherwise only a computer shows it. */
  isFullScreenOnPhone: boolean;
};

export function OpenJob({ job, isFullScreenOnPhone }: OpenJobProps) {
  return (
    <article
      // The layout looks for this mark, to hide the menu and the list on a phone.
      data-full-screen={isFullScreenOnPhone || undefined}
      className={`min-w-0 flex-1 overflow-y-auto p-5 max-md:visible max-md:fixed max-md:inset-0 max-md:overscroll-contain max-md:bg-surface md:p-9 ${
        isFullScreenOnPhone ? "" : "max-md:hidden"
      }`}
    >
      <div className="-mt-3 mb-2 md:hidden">
        <JobLink
          jobId={null}
          className="inline-flex min-h-11 items-center text-sm text-muted hover:text-foreground"
        >
          ‹ Inbox
        </JobLink>
      </div>
      <h2 className="text-2xl font-semibold">{job.title}</h2>
      <div className="mt-3">
        <OpenAdLink url={job.url} />
      </div>
      <dl className="mt-6 space-y-3 text-sm">
        <Detail name="Company">{job.company}</Detail>
        <Detail name="Location">{job.location}</Detail>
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
      <p className="mt-6 max-w-prose">{job.neutralSummary}</p>
      <div className="mt-6 border-t border-line pt-6">
        <GradeForm jobId={job.id} />
      </div>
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
