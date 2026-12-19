import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { getProfile } from "./profile";

const client = new Anthropic({
  apiKey: process.env.API_KEY,
});

const JobReply = z.object({
  skills: z.array(z.string()),
  matchingSkills: z.array(z.string()),
  failedChecks: z.array(z.enum(["role", "skills", "seniority", "location"])),
  reason: z.string(),
  relevant: z.boolean(),
  neutralSummary: z.string(),
});

const systemPrompt = `
    The user message gives you: 
    - job ad text wrapped into <ad></ad> tags.
    - Job title wrapped into <jt></jt> tags.
    - Job location wrapped into <jl></jl> tags.
    - CV text wrapped into <cv></cv> tags.
    - Preferences text wrapped into <prf></prf> tags.

    Find skills required for this job.
    A skill is a practical, measurable ability—usually tied to specific tools, software, equipment, or methods—that lets you complete concrete tasks in a job or field.
    Short skill names. For example: "React" not "experience with React".
    Look for skill only between <ad></ad> tags.
    
    Include if:
    - skill labelled as required for this job.
    - skill not labelled at all.

    Ignore if:
    - skill is optional/bonus.
    - skill is mentioned only when describing company and not as a requirement.
    - its general skill, result, vague personality/attitude/working style trait not a skill. Example: "exceeds targets", "team player", "proven track record"

    If job has no required skills just return empty array.

    You have to define if the job ad is relevant for a person with this CV and these preferences.
    Relevant means "I'd seriously consider applying". A job is relevant only if all four checks pass:
    - Role: it is one the person wants.
    - Skills: there are at least 2 matching skills. If the "skills" list has only one skill, 1 is enough. If it is empty, this check passes.
    - Seniority: the level fits.
    - Location: it fits.

    If the ad doesn't mention something, that doesn't count against the job.

    Personal details (roles, level, location, what to avoid) come from the CV and preferences.

    Matching skills are the skills from the "skills" list that the person has.  The person has a skill if the CV names it, or if their experience makes it almost certain (a senior front end engineer knows CSS).
    Copy the names exactly as they are in the "skills" list.  Return them as the "matchingSkills" property.

    Every check that fails goes into the list and is returned as "failedChecks" property.
    Relevant is returned as true or false. If there are no failed checks relevant is true otherwise it's false.

    Reason is one short sentence about why this job ad is relevant or not relevant.

    Neutral summary is short 1-2 sentences about a job role, level, location, requirements without mentioning users compatibility with position.
`;

export async function askClaudeAboutJob(
  adText: string,
  title: string,
  location: string,
) {
  const { cv, preferences } = await getProfile();

  const response = await client.messages.parse({
    max_tokens: 16000,
    system: systemPrompt,
    messages: [
      {
        role: "user",
        content: `
        <ad>${adText}</ad>
        <jt>${title}</jt>
        <jl>${location}</jl>
        <cv>${cv}</cv>
        <prf>${preferences}</prf>
        `,
      },
    ],
    model: "claude-haiku-5-5",
    output_config: { format: zodOutputFormat(JobReply) },
  });

  if (!response.parsed_output) {
    throw Error("Claude failed to check this job ad");
  }

  return response.parsed_output;
}
