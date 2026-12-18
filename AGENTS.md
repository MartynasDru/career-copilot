# Conventions

## Commits

Conventional Commits: `type: short lowercase description [COPILOT-N]`

Example: `feat: list jobs from greenhouse [COPILOT-2]`

## Branches

`<type>/COPILOT-N-couple-words`, where type matches the commit type: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.

Example: `feat/COPILOT-2-greenhouse-jobs`

## Issues

Title: `COPILOT-N What is done and where`. Description: Where, What, Done when, Tests (if any), in plain, specific words.

Example: `COPILOT-2 Show one company's open jobs on the Jobs page`

## Workflow

For any task that touches 2 or more files, first show me a plan and wait until I confirm before changing anything.

Always: create branch -> work -> commit -> push branch -> open PR with "Closes #N" -> I review and merge.

Never commit to main, never merge.
