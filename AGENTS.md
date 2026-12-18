# Conventions

## Commits

Conventional Commits: `type: short lowercase description [COPILOT-N]`

Example: `feat: list jobs from greenhouse [COPILOT-2]`

## Branches

`<type>/COPILOT-N-couple-words`, where type matches the commit type: `feat`, `fix`, `chore`, `docs`, `refactor`, `test`.

Example: `feat/COPILOT-2-greenhouse-jobs`

## Workflow

For bigger tasks (a new feature, changes across several files, or a design choice), always start in plan mode: show me the plan and wait until I confirm before changing anything.

Always: create branch -> work -> commit -> push branch -> open PR with "Closes #N" -> I review and merge.

Never commit to main, never merge.
