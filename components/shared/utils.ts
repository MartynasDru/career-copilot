/** The address that opens a job on a page, e.g. /graded?job=12. Without a job, it is the page's list. */
export function getJobAddress(page: string, jobId: number | string | null) {
  return jobId === null ? page : `${page}?job=${jobId}`;
}

const companyColors = [
  "bg-company-1",
  "bg-company-2",
  "bg-company-3",
  "bg-company-4",
  "bg-company-5",
  "bg-company-6",
];

/**
 * Picks a colour from the letters of the name, so a company keeps the same colour
 * on every visit without saving it anywhere. Two companies can share a colour.
 */
export function getCompanyColor(company: string) {
  const sum = [...company].reduce(
    (total, letter) => total + letter.charCodeAt(0),
    0,
  );

  return companyColors[sum % companyColors.length];
}
