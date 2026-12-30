/**
 * Returns the date in the time zone of the device the code runs on, e.g.
 * "2026-12-30". Call it in the browser, because the server is in another time zone.
 */
export function getLocalDay(date = new Date()) {
  // toISOString would be shorter, but it gives the UTC date, which is still
  // yesterday for the first hours after midnight in Vilnius.
  const month = String(date.getMonth() + 1).padStart(2, "0"); // January is 0
  const day = String(date.getDate()).padStart(2, "0");

  return `${date.getFullYear()}-${month}-${day}`;
}
