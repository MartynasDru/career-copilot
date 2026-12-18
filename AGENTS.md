# Conventions

## Start here

Before any task, read `docs/brief.md` (what we're building and why) and the GitHub issue you're working on. If they disagree, stop and ask me.

## Commits

Conventional Commits: `type: short lowercase description [COPILOT-N]`

Example: `feat: list jobs from greenhouse [COPILOT-2]`

## Branches

`<type>/COPILOT-N-couple-words`, where type matches the commit type: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.

Example: `feat/COPILOT-2-greenhouse-jobs`

## Issues

Someone who has never seen the project should understand an issue without guessing.

Title: `COPILOT-N What is done and where`

- Good: `COPILOT-10 Add an "+ Add ad" button to the Jobs page`
- Too vague: `COPILOT-10 Add a job`

Description:

- **Where:** the page, server file or terminal command. If nothing changes on the page, say so.
- **What:** each step, including what the user sees or clicks. Explain technical terms in plain words.
- **Done when:** something I can check myself.
- **Tests:** the cases to cover. Leave out if there is no logic to test.

Example:

```md
**Where:** Jobs page, next to the filters.

**What:**

- The button opens a form where I paste a link to a job I like.
- Greenhouse and Ashby links load the ad automatically. For other links, the form asks for the ad text.
- The job is saved as graded relevant.

**Done when:** an ad I add shows under the Saved filter.

**Tests:** Greenhouse and Ashby links are recognised; other links ask for the text.
```

## Workflow

For any task that touches 2 or more files, first show me a plan and wait until I confirm before changing anything.

Always: create branch -> work -> show me the changes -> commit -> push branch -> open PR with "Closes #N" -> I review and merge.

Stop and ask me before each of these steps, one at a time:

1. "Can I commit these changes?"
2. "Can I push the branch?"
3. "Should I open a PR?" Skip this one if the branch already has an open PR.

If your tool can show a question with options, use it and put "Yes" first, so I can just press Enter. Never do a step before I say yes to it. Confirming a plan is not a yes, and a yes covers only the changes you just showed me.

Never commit to main, never merge.
