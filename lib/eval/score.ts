import { EvalResult } from "./eval-job-check";

export function getScore(results: EvalResult[]) {
  const matches = results.filter(
    (result) => result.myGrade === result.claudeVerdict,
  );

  const missedGoodJobs = results.filter(
    (result) => result.myGrade && !result.claudeVerdict,
  );
  const badJobsLetThrough = results.filter(
    (result) => !result.myGrade && result.claudeVerdict,
  );

  return {
    matches: matches.length,
    missedGoodJobs,
    badJobsLetThrough,
  };
}
