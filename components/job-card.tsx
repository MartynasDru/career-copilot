import type { InboxJob } from "@/lib/database/inbox";
import { SkillPill } from "./skill-pill";

export function JobCard({ job }: { job: InboxJob }) {
  const { skills, matchingSkills } = job;

  return (
    <li className="space-y-3 rounded-lg border border-foreground/20 p-4">
      <div>
        <h2 className="font-semibold">
          <a
            href={job.url}
            target="_blank"
            rel="noreferrer"
            className="underline-offset-4 hover:underline"
          >
            {job.title}
          </a>
        </h2>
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
    </li>
  );
}
