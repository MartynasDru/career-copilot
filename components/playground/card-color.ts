const weekdays = [
  "sunday",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
] as const;

const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * Returns the weekday a job was found, or "older" once it is a week old. With
 * a 7-day limit, no two days on the page share a weekday colour. The colour is
 * only about the date and says nothing about the job.
 *
 * Both dates look like "2026-12-23".
 */
export function getCardColor(foundOn: string, today: string) {
  const found = new Date(foundOn);
  const daysAgo = (new Date(today).getTime() - found.getTime()) / DAY_MS;

  // A date without a time is read as UTC, so the weekday must be too.
  return daysAgo >= 7 ? "older" : weekdays[found.getUTCDay()];
}
