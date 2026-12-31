# Conventions

## Start here

Before any task, read `docs/brief.md` (what we're building and why) and the GitHub issue you're working on. If they disagree, stop and ask me.

Before changing any page, read `docs/design.md` (how the app looks and why).

## Commits

Conventional Commits: `type: short lowercase description [COPILOT-N]`

Example: `feat: list jobs from greenhouse [COPILOT-2]`

## Branches

`<type>/COPILOT-N-couple-words`, where type matches the commit type: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.

Example: `feat/COPILOT-2-greenhouse-jobs`

## Issues

Someone who has never seen the project should understand an issue without guessing.

Title: `COPILOT-N What is done and where`

- Good: `COPILOT-10 Add an "+ Add ad" button to the Graded page`
- Too vague: `COPILOT-10 Add a job`

Description:

- **Where:** the page, server file or terminal command. If nothing changes on the page, say so.
- **What:** each step, including what the user sees or clicks. Explain technical terms in plain words.
- **Done when:** something I can check myself.
- **Tests:** the cases to cover. Leave out if there is no logic to test.

Example:

```md
**Where:** Graded page, at the top right.

**What:**

- The button opens a form where I paste a link to a job I like.
- Greenhouse and Ashby links load the ad automatically. For other links, the form asks for the ad text.
- The job is saved as graded relevant.

**Done when:** an ad I add shows under the Relevant filter.

**Tests:** Greenhouse and Ashby links are recognised; other links ask for the text.
```

## Component files

Small helper functions go in one `utils.ts` inside the feature's folder, and hooks go in its `hooks` folder. Don't create a separate file for each helper.

A file goes in `components/shared` only when at least two features use it. Until then, it stays in the folder of the feature that uses it.

## Page text

Text on the page is for someone who doesn't know how the app works inside: say what happened or what to do next, never how jobs are stored or tracked.

## Tests

Put tests in a `tests` folder next to the code they cover, e.g. `lib/database/tests/companies.test.ts`.

## Workflow

For any task that touches 2 or more files, first show me a plan and wait until I confirm before changing anything.

Split the plan into subtasks by area: FE, BE, Database, and others where they make sense (e.g. test setup, docs). Describe each one at a high level: what kind of changes, not the exact edits.

Once I confirm the plan, add the subtasks to the end of the GitHub issue as a checklist, before changing any code. Keep the rest of the issue as it is. Tick each subtask when its changes are committed, and update the list if the plan changes.

```md
**Subtasks:**

- [ ] BE: load the first job's ad as plain text
- [ ] FE: show the skills under the first job's title
```

Work on one subtask at a time. When it is done, show me the changes, ask to commit them, then ask "Can I move to the next subtask?" and wait for my yes.

Always: create branch -> for each subtask: work -> show me the changes -> commit -> after the last one: push branch -> open PR with "Closes #N" -> I review and merge.

Never do a step before I say yes to it. Confirming a plan is not a yes (except for adding its subtasks to the issue), and a yes covers only the changes you just showed me.

Never commit to main, never merge.
