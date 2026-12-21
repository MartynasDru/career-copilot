import type { InboxJob } from "@/lib/database/inbox";
import { GradeForm } from "../shared/grade-form";
import { SkillPill } from "./skill-pill";

export function InboxCard({ job }: { job: InboxJob }) {
  const { skills, matchingSkills } = job;

  return (
    <li className="space-y-3 rounded-lg border border-foreground/20 p-4">
      <div>
        <h2 className="font-semibold">{job.title}</h2>
        <p className="text-sm opacity-70">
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
      <p>{job.neutralSummary}</p>
      <a
        href={job.url}
        target="_blank"
        rel="noreferrer"
        className="inline-block text-sm underline underline-offset-4"
      >
        Open ad
      </a>
      <GradeForm jobId={job.id} />
    </li>
  );
}
