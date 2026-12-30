import { getEvalJobs } from "../database/eval-jobs";
import { getPastGrades } from "../database/past-grades";
import { askClaudeAboutJob } from "../job-check/ask-claude";
import { runInBatches } from "../shared/run-in-batches";

export type EvalResults = {
  withoutGrades: EvalResult[];
  withGrades: EvalResult[];
};

export type EvalResult = {
  title: string;
  myGrade: boolean;
  claudeVerdict: boolean;
  reason: string;
  company: string;
};

export async function evalJobCheck(userId: number) {
  const gradedJobs = await getEvalJobs(userId);

  const pastGrades = await getPastGrades(userId);

  const results: EvalResults = {
    withoutGrades: [],
    withGrades: [],
  };

  const failed = await runInBatches(
    gradedJobs,
    async ({ adText, title, location, relevant, company }) => {
      const withoutGrades = await askClaudeAboutJob(
        adText,
        title,
        location,
        [],
      );
      const withGrades = await askClaudeAboutJob(
        adText,
        title,
        location,
        pastGrades.filter(
          (grade) => !(grade.company === company && grade.title === title),
        ),
      );

      results.withoutGrades.push({
        title,
        company,
        myGrade: relevant,
        claudeVerdict: withoutGrades.relevant,
        reason: withoutGrades.reason,
      });

      results.withGrades.push({
        title,
        company,
        myGrade: relevant,
        claudeVerdict: withGrades.relevant,
        reason: withGrades.reason,
      });
    },
  );

  return {
    failed,
    results,
  };
}
