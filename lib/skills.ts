import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";

const client = new Anthropic({
  apiKey: process.env.API_KEY,
});

const SkillsReply = z.object({
  skills: z.array(z.string()),
});

const systemPrompt = `
    The user message gives you a job ad text wrapped into <ad></ad> tags.
    Find skills required for this job.
    A skill is a practical, measurable ability—usually tied to specific tools, software, equipment, or methods—that lets you complete concrete tasks in a job or field.
    Short skill names. For example: "React" not "experience with React".
    
    Include if:
    - skill labelled as required for this job.
    - skill not labelled at all.

    Ignore if:
    - skill is optional/bonus.
    - skill is mentioned only when describing company and not as a requirement.
    - its general skill, result, vague personality/attitude/working style trait not a skill. Example: "exceeds targets", "team player", "proven track record"

    If job has no required skills just return empty array.
`;

export async function getSkills(adText: string) {
  const response = await client.messages.parse({
    max_tokens: 16000,
    system: systemPrompt,
    messages: [{ role: "user", content: `<ad>${adText}</ad>` }],
    model: "claude-haiku-5-5",
    output_config: { format: zodOutputFormat(SkillsReply) },
  });

  if (!response.parsed_output) {
    throw Error("Claude failed to parse skills");
  }

  return response.parsed_output.skills;
}
