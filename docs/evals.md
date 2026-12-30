# Eval scores

One row per change to the job check prompt, measured with `npm run eval`. Each score is shown as without grades / with grades.

| Date       | Prompt change | Graded jobs | Matches | Good jobs missed | Bad jobs let through |
| ---------- | ------------- | ----------- | ------- | ---------------- | -------------------- |
| 2026-12-30 | Baseline      | 23          | 18 / 17 | 1 / 4            | 4 / 2                |

- Scores are only comparable on the same graded jobs. After grading more, run the eval again before changing the prompt and add the result as a new baseline.
- A 1-job difference is noise.
- The repo is public, so never write company names here.
