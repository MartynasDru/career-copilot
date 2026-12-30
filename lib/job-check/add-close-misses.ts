import {
  addToInbox,
  countGrades,
  getUngradedVerdicts,
} from "../database/inbox";

// Until this many jobs are graded, close misses are about half of the inbox.
const GRADES_FOR_SMALLER_SHARE = 20;
const MAX_WITHOUT_PICKS = 5;

/**
 * Adds close misses (jobs that failed exactly one of the criteria) to the inbox, so the
 * user can find good jobs that Claude rejected. Returns how many were added.
 */
export async function addCloseMisses(userId: number) {
  const ungraded = await getUngradedVerdicts(userId);
  const gradeCount = await countGrades(userId);

  const inbox = ungraded.filter((verdict) => verdict.inInbox);
  const picks = inbox.filter((verdict) => verdict.relevant).length;
  const alreadyAdded = inbox.length - picks;

  // Below zero when the user has graded picks but not close misses.
  const missing = Math.max(0, getTarget(picks, gradeCount) - alreadyAdded);

  const toAdd = ungraded
    .filter(
      (verdict) =>
        !verdict.inInbox &&
        !verdict.relevant &&
        verdict.failedCriteria.length === 1,
    )
    .slice(0, missing);

  if (toAdd.length > 0) {
    await addToInbox(toAdd.map((verdict) => verdict.id));
  }

  return toAdd.length;
}

/** Returns how many close misses should wait in the inbox next to Claude's picks. */
function getTarget(picks: number, gradeCount: number) {
  if (picks === 0) {
    return MAX_WITHOUT_PICKS;
  }

  // One per pick makes half of the inbox, one per 4 picks makes 1 in 5.
  return gradeCount < GRADES_FOR_SMALLER_SHARE ? picks : Math.round(picks / 4);
}
