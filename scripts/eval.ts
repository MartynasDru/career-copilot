import { getScore } from "../lib/eval/score";
import { db } from "../lib/database/db";
import { getOwnerId } from "../lib/database/users";
import { evalJobCheck } from "../lib/eval/eval-job-check";

async function main() {
  try {
    const {
      failed,
      results: { withoutGrades, withGrades },
    } = await evalJobCheck(await getOwnerId());

    if (withoutGrades.length === 0 && failed === 0) {
      console.log("Nothing to score because user has 0 graded jobs");
      return;
    }

    const scoreWithoutGrades = getScore(withoutGrades);
    const scoreWithGrades = getScore(withGrades);

    console.log(`Failed: ${failed}`);

    console.log(
      `Without grades: ${scoreWithoutGrades.matches} of ${withoutGrades.length} matches`,
    );
    console.log(
      `Without grades: ${scoreWithoutGrades.missedGoodJobs.length} of ${withoutGrades.length} missed good jobs`,
    );
    console.log(
      `Without grades: ${scoreWithoutGrades.badJobsLetThrough.length} of ${withoutGrades.length} bad jobs let through`,
    );

    console.log(
      `With grades: ${scoreWithGrades.matches} of ${withoutGrades.length} matches`,
    );
    console.log(
      `With grades: ${scoreWithGrades.missedGoodJobs.length} of ${withoutGrades.length} missed good jobs`,
    );
    console.log(
      `With grades: ${scoreWithGrades.badJobsLetThrough.length} of ${withoutGrades.length} bad jobs let through`,
    );
    scoreWithGrades.missedGoodJobs.forEach((job) =>
      console.log(
        `Missed good job ${job.company} ${job.title}, reason ${job.reason}`,
      ),
    );
    scoreWithGrades.badJobsLetThrough.forEach((job) =>
      console.log(
        `Bad jobs let through ${job.company} ${job.title}, reason ${job.reason}`,
      ),
    );
  } finally {
    // An open database connection would keep the command running.
    await db.$client.end();
  }
}

main();
