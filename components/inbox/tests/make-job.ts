import type { InboxJob } from "@/lib/database/inbox";

export function makeJob(id: number, title: string): InboxJob {
  return {
    id,
    title,
    company: "Bluefox",
    location: "Vilnius",
    url: `https://example.com/${id}`,
    salary: null,
    skills: [],
    matchingSkills: [],
    neutralSummary: "Builds web pages.",
  };
}
