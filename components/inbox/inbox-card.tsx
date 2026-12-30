import type { InboxJob } from "@/lib/database/inbox";
import { GradeForm } from "../shared/grade-form";
import { OpenAdLink } from "../shared/open-ad-link";
import { SkillPill } from "./skill-pill";

export function InboxCard({ job }: { job: InboxJob }) {
  const { skills, matchingSkills } = job;

  return (
    <li className="space-y-3 rounded-lg border border-line bg-card p-4">
      <div>
        <h2 className="font-semibold">{job.title}</h2>
        <p className="text-sm text-muted">
          {job.company} · {job.location}
          {job.salary && ` · ${job.salary}`}
        </p>
      </div>
      {skills.length > 0 && (
        <ul className="flex flex-wrap gap-2 text-sm">
          {/* A Set drops repeated names, in case Claude lists a skill twice. */}
          {[...new Set(skills)].map((skill) => (
            <SkillPill
              key={skill}
              name={skill}
              isMine={matchingSkills.includes(skill)}
            />
          ))}
        </ul>
      )}
      <p className="max-w-prose">{job.neutralSummary}</p>
      <OpenAdLink url={job.url} />
      <GradeForm jobId={job.id} />
    </li>
  );
}
