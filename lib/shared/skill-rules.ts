/**
 * How Claude picks skills from an ad. Every prompt that lists skills uses it, so
 * the same skill always gets the same kind of name.
 */
export const skillRules = `    Find skills required for this job.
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

    If job has no required skills just return empty array.`;
